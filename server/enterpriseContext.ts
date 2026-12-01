import crypto from 'node:crypto';
import {
  fsCommitWrites,
  fsGetDoc,
  fsRunQuery,
  type CommitWriteInput,
} from './firestoreRest.ts';

export type EnterpriseRole =
  | 'org_admin'
  | 'plant_manager'
  | 'engineer'
  | 'operator'
  | 'viewer';

export type DocumentAccessLevel =
  | 'org_all'
  | 'engineering_plus'
  | 'restricted_confidential';

export interface VerifiedEnterpriseCaller {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

export interface AuthorizedOrgContext {
  organization: Record<string, unknown>;
  membership: Record<string, unknown>;
  role: EnterpriseRole;
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function isSafeFirestoreId(val: unknown): val is string {
  return (
    typeof val === 'string' &&
    val.length >= 1 &&
    val.length <= 128 &&
    /^[a-zA-Z0-9_-]+$/.test(val)
  );
}

function canViewDocument(role: EnterpriseRole, accessLevel: string): boolean {
  if (accessLevel === 'org_all') return true;
  if (accessLevel === 'engineering_plus') {
    return role === 'org_admin' || role === 'plant_manager' || role === 'engineer';
  }
  if (accessLevel === 'restricted_confidential') {
    return role === 'org_admin';
  }
  return false;
}

export async function recordEnterpriseAuditLog(
  idToken: string,
  params: {
    orgId: string;
    adminUids: string[];
    actorUid: string;
    action: string;
    targetType: string;
    targetId: string;
    outcome: 'allowed' | 'denied' | 'redacted';
    details: string;
  }
): Promise<void> {
  try {
    const logId = makeId('aud');
    const safeAdmins = params.adminUids.length > 0 ? params.adminUids.slice(0, 50) : [params.actorUid];
    await fsCommitWrites(idToken, [
      {
        docPath: `audit_logs/${logId}`,
        fields: {
          orgId: params.orgId,
          adminUids: safeAdmins,
          actorUid: params.actorUid,
          action: params.action.slice(0, 80),
          targetType: params.targetType.slice(0, 60),
          targetId: params.targetId.slice(0, 128),
          outcome: params.outcome,
          details: params.details.slice(0, 500),
        },
        serverTimestampFields: ['createdAt'],
      },
    ]);
  } catch (err) {
    console.warn('[AUDIT_FALLBACK]', params.action, params.orgId, params.outcome, err instanceof Error ? err.message : '');
  }
}

export async function requireOrgMembership(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string,
  allowedRoles?: EnterpriseRole[]
): Promise<AuthorizedOrgContext> {
  if (!isSafeFirestoreId(orgId)) {
    const err = new Error('Invalid organization identifier.');
    (err as { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const roleDocId = `${orgId}_${caller.uid}`;
  const [roleDoc, orgDoc] = await Promise.all([
    fsGetDoc(idToken, `user_roles/${roleDocId}`),
    fsGetDoc(idToken, `organizations/${orgId}`),
  ]);

  if (!roleDoc || !orgDoc) {
    const err = new Error('You do not have access to this organization.');
    (err as { statusCode?: number }).statusCode = 403;
    throw err;
  }

  const roleData = roleDoc.data;
  const orgData = orgDoc.data;
  if (roleData.status !== 'active' || orgData.status !== 'active') {
    const err = new Error('Organization membership or tenant status is not active.');
    (err as { statusCode?: number }).statusCode = 403;
    throw err;
  }

  const role = String(roleData.role || 'viewer') as EnterpriseRole;
  if (allowedRoles && !allowedRoles.includes(role)) {
    const ownerUid = String(orgData.ownerUid || caller.uid);
    await recordEnterpriseAuditLog(idToken, {
      orgId,
      adminUids: [ownerUid],
      actorUid: caller.uid,
      action: 'RBAC_ACCESS_DENIED',
      targetType: 'organization',
      targetId: orgId,
      outcome: 'denied',
      details: `Role "${role}" denied; required one of [${allowedRoles.join(', ')}].`,
    });
    const err = new Error(`Insufficient permissions for role "${role}".`);
    (err as { statusCode?: number }).statusCode = 403;
    throw err;
  }

  return {
    organization: { id: orgDoc.id, ...orgData },
    membership: { id: roleDoc.id, ...roleData },
    role,
  };
}

export async function listUserOrganizations(
  idToken: string,
  caller: VerifiedEnterpriseCaller
): Promise<{
  organizations: Record<string, unknown>[];
  memberships: Record<string, unknown>[];
}> {
  const roleRows = await fsRunQuery(
    idToken,
    'user_roles',
    [{ field: 'uid', op: 'EQUAL', value: caller.uid }],
    50
  );

  const activeRoles = roleRows.filter((r) => r.data.status === 'active');
  const orgResults = await Promise.all(
    activeRoles.map(async (r) => {
      const orgId = String(r.data.orgId || '');
      if (!isSafeFirestoreId(orgId)) return null;
      const orgDoc = await fsGetDoc(idToken, `organizations/${orgId}`).catch(() => null);
      if (!orgDoc) return null;
      return {
        org: { id: orgDoc.id, ...orgDoc.data },
        membership: { id: r.id, ...r.data },
      };
    })
  );

  const organizations: Record<string, unknown>[] = [];
  const memberships: Record<string, unknown>[] = [];
  for (const item of orgResults) {
    if (!item) continue;
    organizations.push(item.org);
    memberships.push(item.membership);
  }

  return { organizations, memberships };
}

export async function seedDemoWorkspace(
  idToken: string,
  caller: VerifiedEnterpriseCaller
): Promise<{
  created: boolean;
  orgId: string;
  plantId: string;
  assetIds: string[];
}> {
  const uidSlug = caller.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'user';
  const orgId = `org_demo_${uidSlug}`;
  const plantId = `plant_demo_cilegon_${uidSlug}`;
  const roleDocId = `${orgId}_${caller.uid}`;

  const existingOrg = await fsGetDoc(idToken, `organizations/${orgId}`);
  const existingRole = await fsGetDoc(idToken, `user_roles/${roleDocId}`);
  if (existingOrg && existingRole) {
    const existingAssets = await fsRunQuery(
      idToken,
      'assets',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      20
    );
    return {
      created: false,
      orgId,
      plantId,
      assetIds: existingAssets.map((a) => a.id),
    };
  }

  const displayLabel = caller.email ? caller.email.slice(0, 120) : `User ${uidSlug}`;

  if (!existingOrg) {
    await fsCommitWrites(idToken, [
      {
        docPath: `organizations/${orgId}`,
        requireNotExists: true,
        fields: {
          orgId,
          name: 'PT Nusantara Aromatics & Energy (Sample Demo)',
          code: 'DEMO-NAE-01',
          industry: 'Chemical & Petrochemical',
          country: 'Indonesia',
          ownerUid: caller.uid,
          memberUids: [caller.uid],
          isDemo: true,
          aiExternalTransferAllowed: true,
          confidentialAiPolicy: 'redact_restricted',
          status: 'active',
        },
        serverTimestampFields: ['createdAt', 'updatedAt'],
      },
    ]);
  }

  if (!existingRole) {
    await fsCommitWrites(idToken, [
      {
        docPath: `user_roles/${roleDocId}`,
        requireNotExists: true,
        fields: {
          orgId,
          uid: caller.uid,
          displayLabel,
          role: 'org_admin',
          status: 'active',
          grantedBy: caller.uid,
        },
        serverTimestampFields: ['createdAt', 'updatedAt'],
      },
    ]);
  }

  const assetDefs = [
    {
      id: `asset_demo_p101a_${uidSlug}`,
      assetTag: 'P-101A',
      name: 'Hot Aromatics Transfer Pump P-101A',
      category: 'Pumps',
      equipmentType: 'API 610 Overhung Centrifugal Pump (OH2)',
      manufacturerModel: 'Flowserve / Durco Mark 3 OH2-85C',
      criticality: 'critical',
      conditionStatus: 'attention',
      serviceMedium: 'Hot Hydrocarbon Process Stream (85 C, SG 0.84)',
      designSpecs: {
        ratedFlowM3h: 120,
        ratedHeadM: 58,
        motorPowerKw: 45,
        operatingTempC: 85,
        sealPlan: 'API Plan 11 / Single Cartridge Seal',
      },
      notes:
        'Sample MVP asset demonstrating recurring mechanical seal leakage (~6-week interval) and elevated high-frequency suction flange vibration.',
    },
    {
      id: `asset_demo_c201_${uidSlug}`,
      assetTag: 'C-201',
      name: 'Instrument Air Screw Compressor C-201',
      category: 'Compressors',
      equipmentType: 'Oil-Injected Rotary Screw Compressor Package',
      manufacturerModel: 'Atlas Copco GA 90 VSD+ (Sample)',
      criticality: 'critical',
      conditionStatus: 'normal',
      serviceMedium: 'Compressed Instrument Air (7.5 barg, Dried)',
      designSpecs: {
        ratedCapacityNm3h: 820,
        dischargePressureBarg: 7.5,
        motorPowerKw: 90,
        dryerDewPointC: -40,
      },
      notes: 'Primary plant instrument air supply feeding pneumatic control valves and ESD headers.',
    },
    {
      id: `asset_demo_fv304_${uidSlug}`,
      assetTag: 'FV-304',
      name: 'HP Steam Reboiler Control Valve FV-304',
      category: 'Valves & Flow Control',
      equipmentType: 'Cage-Guided Globe Control Valve w/ Smart Positioner',
      manufacturerModel: 'Fisher EZ / DVC6200 (Sample)',
      criticality: 'essential',
      conditionStatus: 'attention',
      serviceMedium: 'Medium-Pressure Saturated Steam (14 barg, 198 C)',
      designSpecs: {
        ratedCv: 65,
        lineSizeMm: 100,
        trimCharacteristic: 'Equal Percentage',
        normalOpeningPct: 16,
      },
      notes: 'Sample MVP asset operating below 20% stem opening during turndown with minor hunting cycles.',
    },
    {
      id: `asset_demo_e402_${uidSlug}`,
      assetTag: 'E-402',
      name: 'Aromatics Overhead Condenser E-402',
      category: 'Heat Exchangers',
      equipmentType: 'BEM Shell & Tube Heat Exchanger',
      manufacturerModel: 'TEMA BEM 900-6000 (Sample)',
      criticality: 'essential',
      conditionStatus: 'normal',
      serviceMedium: 'Aromatics Vapor (Shell) / Cooling Water (Tube)',
      designSpecs: {
        designDutyKw: 2450,
        surfaceAreaM2: 185,
        designPressureBarg: 12,
        tubeMaterial: 'SS 316L',
      },
      notes: 'Monitored manually via weekly shell/tube differential temperature checks.',
    },
    {
      id: `asset_demo_skd501_${uidSlug}`,
      assetTag: 'SKD-501',
      name: 'Cooling Water Corrosion Inhibitor Dosing Skid',
      category: 'Integrated Skid Systems',
      equipmentType: 'Dual-Head Chemical Dosing & Telemetry Skid',
      manufacturerModel: 'VALNUSA ChemDose Skid Package (Sample)',
      criticality: 'standard',
      conditionStatus: 'normal',
      serviceMedium: 'Phosphate Corrosion Inhibitor Solution (5% wt)',
      designSpecs: {
        dosingCapacityLph: 45,
        dischargePressureBarg: 8,
        tankVolumeL: 1000,
        pumpConfiguration: '1 Duty / 1 Standby Diaphragm',
      },
      notes: 'Packaged chemical dosing skid with local calibration pot and stroke verification.',
    },
  ];

  const opsRecords = [
    {
      id: `op_demo_1_${uidSlug}`,
      assetId: assetDefs[0].id,
      recordType: 'inspection_log',
      observedAt: '2026-11-24 09:30 WIB',
      summary: '[Sample / Simulated] Handheld route check: elevated high-frequency vibration near suction flange; minor weeping observed at seal gland.',
      metrics: {
        suctionFlangeVibMmS: 6.8,
        bearingDeTempC: 76,
        processFluidTempC: 85,
        sealLeakIntervalWeeks: 6,
      },
      severity: 'attention',
    },
    {
      id: `op_demo_2_${uidSlug}`,
      assetId: assetDefs[0].id,
      recordType: 'maintenance_event',
      observedAt: '2026-10-14 14:00 WIB',
      summary: '[Sample / Simulated] Mechanical seal cartridge replaced (3rd replacement in 18 weeks); carbon face showed heat checking and edge chipping.',
      metrics: {
        downtimeHours: 7.5,
        flushPlan: 'API Plan 11',
      },
      severity: 'warning',
    },
    {
      id: `op_demo_3_${uidSlug}`,
      assetId: assetDefs[1].id,
      recordType: 'operating_reading',
      observedAt: '2026-11-28 08:00 WIB',
      summary: '[Sample / Simulated] Manual morning log: compressor operating smoothly within nominal VSD load band.',
      metrics: {
        dischargePressureBarg: 7.45,
        airendTempC: 82,
        motorLoadPct: 68,
      },
      severity: 'normal',
    },
    {
      id: `op_demo_4_${uidSlug}`,
      assetId: assetDefs[2].id,
      recordType: 'process_note',
      observedAt: '2026-11-27 11:15 WIB',
      summary: '[Sample / Simulated] Panel operator noted +/- 3.5% steam flow oscillation while valve operating at 15-18% travel during reduced throughput.',
      metrics: {
        valveTravelPct: 16.2,
        upstreamPressureBarg: 14.1,
        downstreamPressureBarg: 4.8,
      },
      severity: 'attention',
    },
    {
      id: `op_demo_5_${uidSlug}`,
      assetId: assetDefs[3].id,
      recordType: 'operating_reading',
      observedAt: '2026-11-26 10:00 WIB',
      summary: '[Sample / Simulated] Weekly thermal balance check: cooling water delta-T 9.4 C; fouling margin within design allowance.',
      metrics: {
        cwInletC: 31.2,
        cwOutletC: 40.6,
        processOutletC: 49.0,
      },
      severity: 'normal',
    },
    {
      id: `op_demo_6_${uidSlug}`,
      assetId: assetDefs[4].id,
      recordType: 'inspection_log',
      observedAt: '2026-11-28 07:45 WIB',
      summary: '[Sample / Simulated] Skid calibration pot verified at 22.5 L/h dosing rate; day tank level 74%, zero tubing leaks.',
      metrics: {
        dosingRateLph: 22.5,
        tankLevelPct: 74,
        dischargePressureBarg: 5.4,
      },
      severity: 'normal',
    },
  ];

  const docDefs = [
    {
      id: `doc_demo_p101a_ds_${uidSlug}`,
      plantId,
      assetId: assetDefs[0].id,
      title: 'P-101A API 610 Datasheet & Mechanical Seal Arrangement (Sample)',
      docType: 'datasheet',
      accessLevel: 'org_all',
      aiShareable: true,
      summary:
        'Sample Technical Reference: Pump P-101A is an API 610 OH2 centrifugal transfer pump rated 120 m3/h at 58 m head (BEP efficiency 74%, NPSHr 3.2 m at rated flow). Current seal arrangement uses API Plan 11 product recirculation from discharge without seal cooler; fluid vapor pressure at 85 C must be checked against suction vessel level and strainer dP to confirm NPSHa margin.',
    },
    {
      id: `doc_demo_c201_sop_${uidSlug}`,
      plantId,
      assetId: assetDefs[1].id,
      title: 'C-201 Instrument Air Compressor Preventive Inspection SOP (Sample)',
      docType: 'sop',
      accessLevel: 'org_all',
      aiShareable: true,
      summary:
        'Sample Technical SOP: Daily operator verification covers discharge header pressure (7.2-7.6 barg), airend temperature (< 95 C), oil separator differential pressure (< 0.8 bar), and desiccant dryer dew point (<= -40 C).',
    },
    {
      id: `doc_demo_fv304_note_${uidSlug}`,
      plantId,
      assetId: assetDefs[2].id,
      title: 'FV-304 Steam Header Valve Cv & Low-Opening Hunting Evaluation (Engineering)',
      docType: 'rca_summary',
      accessLevel: 'engineering_plus',
      aiShareable: true,
      summary:
        'Engineering Review Summary: Valve FV-304 has rated Cv 65, causing normal turndown steam flow to sit at 15-18% travel where gain sensitivity and packing friction induce hunting. Recommended verification: check actuator deadband, bench-set hysteresis, and evaluate reduced-trim Cv 38 retrofit.',
    },
    {
      id: `doc_demo_restricted_${uidSlug}`,
      plantId,
      assetId: '',
      title: 'Cilegon Unit 01 Vendor Commercial Pricing & Margin Schedule (Confidential)',
      docType: 'commercial_restricted',
      accessLevel: 'restricted_confidential',
      aiShareable: false,
      summary:
        'CONFIDENTIAL COMMERCIAL SCHEDULE: Internal negotiated supplier discounts, target margin thresholds, and proprietary commercial terms. Policy prohibits forwarding this document to external AI services.',
    },
  ];

  const batch1: CommitWriteInput[] = [
    {
      docPath: `plants/${plantId}`,
      fields: {
        orgId,
        memberUids: [caller.uid],
        code: 'PLT-CLG-01',
        name: 'Cilegon Aromatics & Utilities Plant (Sample)',
        location: 'Cilegon Industrial Estate, Banten, Indonesia',
        sector: 'Chemical & Petrochemical',
        operatingStatus: 'operational',
        description:
          'Sample MVP demonstration industrial facility housing rotating transfer pumps, utility air compression, steam control loops, condensation heat exchange, and chemical dosing skids.',
        isDemo: true,
        createdBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'],
    },
    ...assetDefs.map((a) => ({
      docPath: `assets/${a.id}`,
      fields: {
        orgId,
        plantId,
        memberUids: [caller.uid],
        assetTag: a.assetTag,
        name: a.name,
        category: a.category,
        equipmentType: a.equipmentType,
        manufacturerModel: a.manufacturerModel,
        criticality: a.criticality,
        conditionStatus: a.conditionStatus,
        designSpecs: a.designSpecs,
        serviceMedium: a.serviceMedium,
        notes: a.notes,
        isDemo: true,
        createdBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'] as ('createdAt' | 'updatedAt')[],
    })),
  ];

  await fsCommitWrites(idToken, batch1);

  const batch2: CommitWriteInput[] = [
    ...opsRecords.map((r) => ({
      docPath: `operational_records/${r.id}`,
      fields: {
        orgId,
        plantId,
        assetId: r.assetId,
        memberUids: [caller.uid],
        recordType: r.recordType,
        sourceLabel: 'sample_simulated',
        isSimulated: true,
        observedAt: r.observedAt,
        summary: r.summary,
        metrics: r.metrics,
        severity: r.severity,
        recordedBy: caller.uid,
      },
      serverTimestampFields: ['createdAt'] as ('createdAt' | 'updatedAt')[],
    })),
    ...docDefs.map((d) => ({
      docPath: `documents/${d.id}`,
      fields: {
        orgId,
        ...(d.plantId ? { plantId: d.plantId } : {}),
        ...(d.assetId ? { assetId: d.assetId } : {}),
        memberUids: [caller.uid],
        title: d.title,
        docType: d.docType,
        accessLevel: d.accessLevel,
        aiShareable: d.aiShareable,
        summary: d.summary,
        isDemo: true,
        createdBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'] as ('createdAt' | 'updatedAt')[],
    })),
  ];

  await fsCommitWrites(idToken, batch2);

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [caller.uid],
    actorUid: caller.uid,
    action: 'DEMO_WORKSPACE_INITIALIZED',
    targetType: 'organization',
    targetId: orgId,
    outcome: 'allowed',
    details: 'Initialized sample demo organization, 1 industrial plant, 5 assets, 6 sample operational records, and 4 technical documents.',
  });

  return {
    created: true,
    orgId,
    plantId,
    assetIds: assetDefs.map((a) => a.id),
  };
}

export async function getOrganizationOverview(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string
): Promise<{
  organization: Record<string, unknown>;
  membership: Record<string, unknown>;
  plants: Record<string, unknown>[];
  assets: Record<string, unknown>[];
  operationalRecords: Record<string, unknown>[];
  documents: Record<string, unknown>[];
  blockedRestrictedDocCount: number;
}> {
  const authCtx = await requireOrgMembership(idToken, caller, orgId);

  const [plantRows, assetRows, opRows, visibleDocRows] = await Promise.all([
    fsRunQuery(
      idToken,
      'plants',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      50
    ),
    fsRunQuery(
      idToken,
      'assets',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      100
    ),
    fsRunQuery(
      idToken,
      'operational_records',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      100
    ),
    // Note: firestore.rules blocks non-creator from listing restricted_confidential docs;
    // creator/org_admin can still list docs they created, while we also enforce role-based filtering here.
    fsRunQuery(
      idToken,
      'documents',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      100
    ).catch(async () => {
      // Fallback for non-creator members if restricted_confidential docs exist in org
      const nonRestricted = await fsRunQuery(
        idToken,
        'documents',
        [
          { field: 'orgId', op: 'EQUAL', value: orgId },
          { field: 'accessLevel', op: 'EQUAL', value: 'org_all' },
        ],
        100
      );
      return nonRestricted;
    }),
  ]);

  const authorizedDocs: Record<string, unknown>[] = [];
  let blockedRestrictedDocCount = 0;

  for (const d of visibleDocRows) {
    const level = String(d.data.accessLevel || 'org_all');
    if (canViewDocument(authCtx.role, level)) {
      authorizedDocs.push({ id: d.id, ...d.data });
    } else {
      blockedRestrictedDocCount++;
    }
  }

  const adminUids = [String(authCtx.organization.ownerUid || caller.uid)];
  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids,
    actorUid: caller.uid,
    action: 'ENTERPRISE_OVERVIEW_READ',
    targetType: 'organization',
    targetId: orgId,
    outcome: 'allowed',
    details: `Loaded ${plantRows.length} plants, ${assetRows.length} assets, ${authorizedDocs.length} authorized docs.`,
  });

  return {
    organization: authCtx.organization,
    membership: authCtx.membership,
    plants: plantRows.map((p) => ({ id: p.id, ...p.data })),
    assets: assetRows.map((a) => ({ id: a.id, ...a.data })),
    operationalRecords: opRows
      .map((r) => ({ id: r.id, ...r.data }))
      .sort((a, b) => Number((b as { createdAt?: number }).createdAt || 0) - Number((a as { createdAt?: number }).createdAt || 0)),
    documents: authorizedDocs,
    blockedRestrictedDocCount,
  };
}

export async function getAuthorizedAssetDetail(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string,
  assetId: string
): Promise<{
  organization: Record<string, unknown>;
  role: EnterpriseRole;
  plant: Record<string, unknown> | null;
  asset: Record<string, unknown>;
  operationalRecords: Record<string, unknown>[];
  documents: Record<string, unknown>[];
  blockedConfidentialCount: number;
}> {
  if (!isSafeFirestoreId(assetId)) {
    const err = new Error('Invalid asset identifier.');
    (err as { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const authCtx = await requireOrgMembership(idToken, caller, orgId);
  const assetDoc = await fsGetDoc(idToken, `assets/${assetId}`);

  if (!assetDoc || assetDoc.data.orgId !== orgId) {
    const err = new Error('Asset not found within the authorized organization.');
    (err as { statusCode?: number }).statusCode = 404;
    throw err;
  }

  const plantId = String(assetDoc.data.plantId || '');
  const [plantDoc, opRows, docRows] = await Promise.all([
    isSafeFirestoreId(plantId) ? fsGetDoc(idToken, `plants/${plantId}`) : Promise.resolve(null),
    fsRunQuery(
      idToken,
      'operational_records',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'assetId', op: 'EQUAL', value: assetId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      50
    ),
    fsRunQuery(
      idToken,
      'documents',
      [
        { field: 'orgId', op: 'EQUAL', value: orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      50
    ).catch(() => []),
  ]);

  const authorizedDocs: Record<string, unknown>[] = [];
  let blockedConfidentialCount = 0;

  for (const d of docRows) {
    const docAssetId = String(d.data.assetId || '');
    const docPlantId = String(d.data.plantId || '');
    if (docAssetId && docAssetId !== assetId) continue;
    if (!docAssetId && docPlantId && docPlantId !== plantId) continue;

    const level = String(d.data.accessLevel || 'org_all');
    if (canViewDocument(authCtx.role, level)) {
      authorizedDocs.push({ id: d.id, ...d.data });
    } else {
      blockedConfidentialCount++;
    }
  }

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [String(authCtx.organization.ownerUid || caller.uid)],
    actorUid: caller.uid,
    action: 'ASSET_CONTEXT_READ',
    targetType: 'asset',
    targetId: assetId,
    outcome: 'allowed',
    details: `Authorized detail for ${String(assetDoc.data.assetTag || assetId)} (${opRows.length} logs, ${authorizedDocs.length} docs).`,
  });

  return {
    organization: authCtx.organization,
    role: authCtx.role,
    plant: plantDoc && plantDoc.data.orgId === orgId ? { id: plantDoc.id, ...plantDoc.data } : null,
    asset: { id: assetDoc.id, ...assetDoc.data },
    operationalRecords: opRows
      .map((r) => ({ id: r.id, ...r.data }))
      .sort((a, b) => Number((b as { createdAt?: number }).createdAt || 0) - Number((a as { createdAt?: number }).createdAt || 0)),
    documents: authorizedDocs,
    blockedConfidentialCount,
  };
}

export async function buildAuthorizedPalapaEnterpriseEnvelope(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  params: {
    orgId: string;
    plantId?: string | null;
    assetId?: string | null;
  }
): Promise<{
  allowed: boolean;
  policyReason?: string;
  role: EnterpriseRole;
  contextText: string;
  organizationName: string;
  plantName?: string;
  assetTag?: string;
  includedDocCount: number;
  blockedConfidentialCount: number;
}> {
  const authCtx = await requireOrgMembership(idToken, caller, params.orgId);
  const org = authCtx.organization;
  const adminUids = [String(org.ownerUid || caller.uid)];

  const aiAllowed = Boolean(org.aiExternalTransferAllowed) && org.confidentialAiPolicy !== 'block_all_external';
  if (!aiAllowed) {
    await recordEnterpriseAuditLog(idToken, {
      orgId: params.orgId,
      adminUids,
      actorUid: caller.uid,
      action: 'MR_PALAPA_CONTEXT_BLOCKED',
      targetType: params.assetId ? 'asset' : params.plantId ? 'plant' : 'organization',
      targetId: params.assetId || params.plantId || params.orgId,
      outcome: 'denied',
      details: 'Blocked forwarding enterprise context to external AI due to organization AI data policy.',
    });
    return {
      allowed: false,
      policyReason:
        'Organization AI Data Policy currently prohibits sending enterprise context to external AI services.',
      role: authCtx.role,
      contextText: '',
      organizationName: String(org.name || params.orgId),
      includedDocCount: 0,
      blockedConfidentialCount: 0,
    };
  }

  let plantData: Record<string, unknown> | null = null;
  if (params.plantId) {
    if (!isSafeFirestoreId(params.plantId)) {
      const err = new Error('Invalid plant identifier.');
      (err as { statusCode?: number }).statusCode = 400;
      throw err;
    }
    const pDoc = await fsGetDoc(idToken, `plants/${params.plantId}`);
    if (!pDoc || pDoc.data.orgId !== params.orgId) {
      const err = new Error('Selected plant does not belong to the authorized organization.');
      (err as { statusCode?: number }).statusCode = 403;
      throw err;
    }
    plantData = { id: pDoc.id, ...pDoc.data };
  }

  let assetData: Record<string, unknown> | null = null;
  let opRecords: Record<string, unknown>[] = [];
  if (params.assetId) {
    if (!isSafeFirestoreId(params.assetId)) {
      const err = new Error('Invalid asset identifier.');
      (err as { statusCode?: number }).statusCode = 400;
      throw err;
    }
    const aDoc = await fsGetDoc(idToken, `assets/${params.assetId}`);
    if (!aDoc || aDoc.data.orgId !== params.orgId) {
      const err = new Error('Selected asset does not belong to the authorized organization.');
      (err as { statusCode?: number }).statusCode = 403;
      throw err;
    }
    if (params.plantId && aDoc.data.plantId !== params.plantId) {
      const err = new Error('Selected asset does not belong to the selected plant.');
      (err as { statusCode?: number }).statusCode = 403;
      throw err;
    }
    assetData = { id: aDoc.id, ...aDoc.data };
    if (!plantData && isSafeFirestoreId(aDoc.data.plantId)) {
      const parentPlant = await fsGetDoc(idToken, `plants/${String(aDoc.data.plantId)}`);
      if (parentPlant && parentPlant.data.orgId === params.orgId) {
        plantData = { id: parentPlant.id, ...parentPlant.data };
      }
    }
    const rawOps = await fsRunQuery(
      idToken,
      'operational_records',
      [
        { field: 'orgId', op: 'EQUAL', value: params.orgId },
        { field: 'assetId', op: 'EQUAL', value: params.assetId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      10
    );
    opRecords = rawOps.map((r) => ({ id: r.id, ...r.data }));
  } else if (params.plantId) {
    const rawOps = await fsRunQuery(
      idToken,
      'operational_records',
      [
        { field: 'orgId', op: 'EQUAL', value: params.orgId },
        { field: 'plantId', op: 'EQUAL', value: params.plantId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ],
      8
    );
    opRecords = rawOps.map((r) => ({ id: r.id, ...r.data }));
  }

  const rawDocs = await fsRunQuery(
    idToken,
    'documents',
    [
      { field: 'orgId', op: 'EQUAL', value: params.orgId },
      { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
    ],
    25
  ).catch(() => []);

  const shareableDocs: Record<string, unknown>[] = [];
  let blockedConfidentialCount = 0;

  for (const d of rawDocs) {
    const docAssetId = String(d.data.assetId || '');
    const docPlantId = String(d.data.plantId || '');
    if (params.assetId && docAssetId && docAssetId !== params.assetId) continue;
    if (params.plantId && !docAssetId && docPlantId && docPlantId !== params.plantId) continue;

    const accessLevel = String(d.data.accessLevel || 'org_all');
    const aiShareable = Boolean(d.data.aiShareable);
    if (
      accessLevel === 'restricted_confidential' ||
      !aiShareable ||
      !canViewDocument(authCtx.role, accessLevel)
    ) {
      blockedConfidentialCount++;
      continue;
    }
    shareableDocs.push({ id: d.id, ...d.data });
  }

  const lines: string[] = [
    `Organization: ${String(org.name)} (${String(org.code)}) | Industry: ${String(org.industry)} | Tenant Demo Flag: ${Boolean(org.isDemo)}`,
    `Authenticated Caller Role: ${authCtx.role}`,
  ];

  if (plantData) {
    lines.push(
      `Plant / Facility: ${String(plantData.name)} (${String(plantData.code)}) | Location: ${String(plantData.location)} | Status: ${String(plantData.operatingStatus)}`
    );
  }

  if (assetData) {
    lines.push(
      `Selected Asset: [${String(assetData.assetTag)}] ${String(assetData.name)}`,
      `Category / Type: ${String(assetData.category)} — ${String(assetData.equipmentType)} (${String(assetData.manufacturerModel)})`,
      `Criticality: ${String(assetData.criticality)} | Current Condition: ${String(assetData.conditionStatus)} | Medium: ${String(assetData.serviceMedium)}`,
      `Design Specs: ${JSON.stringify(assetData.designSpecs || {})}`,
      `Asset Notes: ${String(assetData.notes || '')}`
    );
  }

  if (opRecords.length > 0) {
    lines.push('Operational Records (Recent):');
    for (const r of opRecords.slice(0, 6)) {
      const tag = r.isSimulated ? '[SAMPLE / SIMULATED DATA]' : '[MANUAL FIELD ENTRY]';
      lines.push(
        `- ${tag} ${String(r.observedAt)} (${String(r.severity)}): ${String(r.summary)} | Metrics: ${JSON.stringify(r.metrics || {})}`
      );
    }
  }

  if (shareableDocs.length > 0) {
    lines.push('Authorized AI-Shareable Technical Documents:');
    for (const docItem of shareableDocs.slice(0, 5)) {
      lines.push(
        `- ${String(docItem.title)} [${String(docItem.docType)} / ${String(docItem.accessLevel)}]: ${String(docItem.summary)}`
      );
    }
  }

  if (blockedConfidentialCount > 0) {
    lines.push(
      `Policy Note: ${blockedConfidentialCount} restricted/non-AI-shareable document(s) were automatically excluded under organization confidentiality rules.`
    );
  }

  await recordEnterpriseAuditLog(idToken, {
    orgId: params.orgId,
    adminUids,
    actorUid: caller.uid,
    action: 'MR_PALAPA_CONTEXT_AUTHORIZED',
    targetType: params.assetId ? 'asset' : params.plantId ? 'plant' : 'organization',
    targetId: params.assetId || params.plantId || params.orgId,
    outcome: blockedConfidentialCount > 0 ? 'redacted' : 'allowed',
    details: `Shared context with PALAPA (${opRecords.length} logs, ${shareableDocs.length} docs; ${blockedConfidentialCount} restricted doc(s) excluded).`,
  });

  return {
    allowed: true,
    role: authCtx.role,
    contextText: lines.join('\n'),
    organizationName: String(org.name || params.orgId),
    plantName: plantData ? String(plantData.name || '') : undefined,
    assetTag: assetData ? String(assetData.assetTag || '') : undefined,
    includedDocCount: shareableDocs.length,
    blockedConfidentialCount,
  };
}

export async function createEnterpriseOrganization(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  input: {
    name: string;
    code: string;
    industry: string;
    country: string;
    aiExternalTransferAllowed?: boolean;
  }
): Promise<Record<string, unknown>> {
  const orgId = makeId('org');
  const roleId = `${orgId}_${caller.uid}`;
  const cleanName = input.name.trim().slice(0, 160);
  const cleanCode = input.code.trim().toUpperCase().slice(0, 40) || 'ORG-01';
  const cleanIndustry = input.industry.trim().slice(0, 80) || 'General Manufacturing';
  const cleanCountry = input.country.trim().slice(0, 80) || 'Indonesia';
  const aiAllowed = input.aiExternalTransferAllowed ?? true;

  await fsCommitWrites(idToken, [
    {
      docPath: `organizations/${orgId}`,
      requireNotExists: true,
      fields: {
        orgId,
        name: cleanName,
        code: cleanCode,
        industry: cleanIndustry,
        country: cleanCountry,
        ownerUid: caller.uid,
        memberUids: [caller.uid],
        isDemo: false,
        aiExternalTransferAllowed: aiAllowed,
        confidentialAiPolicy: 'redact_restricted',
        status: 'active',
      },
      serverTimestampFields: ['createdAt', 'updatedAt'],
    },
  ]);

  await fsCommitWrites(idToken, [
    {
      docPath: `user_roles/${roleId}`,
      requireNotExists: true,
      fields: {
        orgId,
        uid: caller.uid,
        displayLabel: (caller.email || caller.uid).slice(0, 120),
        role: 'org_admin',
        status: 'active',
        grantedBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'],
    },
  ]);

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [caller.uid],
    actorUid: caller.uid,
    action: 'ORGANIZATION_CREATED',
    targetType: 'organization',
    targetId: orgId,
    outcome: 'allowed',
    details: `Created organization "${cleanName}" (${cleanCode}).`,
  });

  const created = await fsGetDoc(idToken, `organizations/${orgId}`);
  return created ? { id: created.id, ...created.data } : { id: orgId, orgId, name: cleanName };
}

export async function createEnterprisePlant(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string,
  input: {
    code: string;
    name: string;
    location: string;
    sector: string;
    operatingStatus?: 'operational' | 'turnaround' | 'commissioning' | 'standby';
    description?: string;
  }
): Promise<Record<string, unknown>> {
  const authCtx = await requireOrgMembership(idToken, caller, orgId, ['org_admin', 'plant_manager']);
  const memberUids = Array.isArray(authCtx.organization.memberUids)
    ? (authCtx.organization.memberUids as string[])
    : [caller.uid];
  const plantId = makeId('plant');

  await fsCommitWrites(idToken, [
    {
      docPath: `plants/${plantId}`,
      requireNotExists: true,
      fields: {
        orgId,
        memberUids,
        code: input.code.trim().toUpperCase().slice(0, 40) || 'PLT-01',
        name: input.name.trim().slice(0, 160),
        location: input.location.trim().slice(0, 140) || 'Indonesia',
        sector: input.sector.trim().slice(0, 80) || String(authCtx.organization.industry || 'General Manufacturing'),
        operatingStatus: input.operatingStatus || 'operational',
        description: (input.description || '').trim().slice(0, 1200),
        isDemo: false,
        createdBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'],
    },
  ]);

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [String(authCtx.organization.ownerUid || caller.uid)],
    actorUid: caller.uid,
    action: 'PLANT_CREATED',
    targetType: 'plant',
    targetId: plantId,
    outcome: 'allowed',
    details: `Created plant "${input.name.trim().slice(0, 80)}".`,
  });

  const doc = await fsGetDoc(idToken, `plants/${plantId}`);
  return doc ? { id: doc.id, ...doc.data } : { id: plantId, orgId };
}

export async function createEnterpriseAsset(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string,
  input: {
    plantId: string;
    assetTag: string;
    name: string;
    category: string;
    equipmentType: string;
    manufacturerModel: string;
    criticality: 'critical' | 'essential' | 'standard';
    conditionStatus: 'normal' | 'attention' | 'warning' | 'offline';
    serviceMedium: string;
    notes?: string;
    designSpecs?: Record<string, string | number>;
  }
): Promise<Record<string, unknown>> {
  const authCtx = await requireOrgMembership(idToken, caller, orgId, ['org_admin', 'plant_manager', 'engineer']);
  if (!isSafeFirestoreId(input.plantId)) {
    const err = new Error('Invalid plant ID.');
    (err as { statusCode?: number }).statusCode = 400;
    throw err;
  }
  const plantDoc = await fsGetDoc(idToken, `plants/${input.plantId}`);
  if (!plantDoc || plantDoc.data.orgId !== orgId) {
    const err = new Error('Plant does not belong to this organization.');
    (err as { statusCode?: number }).statusCode = 403;
    throw err;
  }

  const memberUids = Array.isArray(authCtx.organization.memberUids)
    ? (authCtx.organization.memberUids as string[])
    : [caller.uid];
  const assetId = makeId('asset');

  await fsCommitWrites(idToken, [
    {
      docPath: `assets/${assetId}`,
      requireNotExists: true,
      fields: {
        orgId,
        plantId: input.plantId,
        memberUids,
        assetTag: input.assetTag.trim().toUpperCase().slice(0, 48),
        name: input.name.trim().slice(0, 160),
        category: input.category.trim().slice(0, 80),
        equipmentType: input.equipmentType.trim().slice(0, 120),
        manufacturerModel: input.manufacturerModel.trim().slice(0, 140),
        criticality: input.criticality,
        conditionStatus: input.conditionStatus,
        designSpecs: input.designSpecs || {},
        serviceMedium: input.serviceMedium.trim().slice(0, 160),
        notes: (input.notes || '').trim().slice(0, 2000),
        isDemo: false,
        createdBy: caller.uid,
      },
      serverTimestampFields: ['createdAt', 'updatedAt'],
    },
  ]);

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [String(authCtx.organization.ownerUid || caller.uid)],
    actorUid: caller.uid,
    action: 'ASSET_REGISTERED',
    targetType: 'asset',
    targetId: assetId,
    outcome: 'allowed',
    details: `Registered asset [${input.assetTag.trim().slice(0, 24)}] ${input.name.trim().slice(0, 80)}.`,
  });

  const doc = await fsGetDoc(idToken, `assets/${assetId}`);
  return doc ? { id: doc.id, ...doc.data } : { id: assetId, orgId, plantId: input.plantId };
}

export async function createManualOperationalRecord(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string,
  input: {
    plantId: string;
    assetId: string;
    recordType: 'inspection_log' | 'operating_reading' | 'maintenance_event' | 'process_note';
    observedAt?: string;
    summary: string;
    severity: 'normal' | 'attention' | 'warning';
    metrics?: Record<string, string | number>;
  }
): Promise<Record<string, unknown>> {
  const authCtx = await requireOrgMembership(idToken, caller, orgId, [
    'org_admin',
    'plant_manager',
    'engineer',
    'operator',
  ]);
  if (!isSafeFirestoreId(input.assetId) || !isSafeFirestoreId(input.plantId)) {
    const err = new Error('Invalid plant or asset ID.');
    (err as { statusCode?: number }).statusCode = 400;
    throw err;
  }

  const assetDoc = await fsGetDoc(idToken, `assets/${input.assetId}`);
  if (!assetDoc || assetDoc.data.orgId !== orgId || assetDoc.data.plantId !== input.plantId) {
    const err = new Error('Asset does not belong to the specified organization and plant.');
    (err as { statusCode?: number }).statusCode = 403;
    throw err;
  }

  const memberUids = Array.isArray(authCtx.organization.memberUids)
    ? (authCtx.organization.memberUids as string[])
    : [caller.uid];
  const recordId = makeId('op');
  const observedAt = (input.observedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')).slice(0, 40);

  await fsCommitWrites(idToken, [
    {
      docPath: `operational_records/${recordId}`,
      requireNotExists: true,
      fields: {
        orgId,
        plantId: input.plantId,
        assetId: input.assetId,
        memberUids,
        recordType: input.recordType,
        sourceLabel: 'manual_field_entry',
        isSimulated: false,
        observedAt,
        summary: input.summary.trim().slice(0, 300),
        metrics: input.metrics || {},
        severity: input.severity,
        recordedBy: caller.uid,
      },
      serverTimestampFields: ['createdAt'],
    },
  ]);

  await recordEnterpriseAuditLog(idToken, {
    orgId,
    adminUids: [String(authCtx.organization.ownerUid || caller.uid)],
    actorUid: caller.uid,
    action: 'OPERATIONAL_RECORD_LOGGED',
    targetType: 'asset',
    targetId: input.assetId,
    outcome: 'allowed',
    details: `Logged manual ${input.recordType} (${input.severity}).`,
  });

  const doc = await fsGetDoc(idToken, `operational_records/${recordId}`);
  return doc ? { id: doc.id, ...doc.data } : { id: recordId, orgId };
}

export async function listOrganizationAuditLogs(
  idToken: string,
  caller: VerifiedEnterpriseCaller,
  orgId: string
): Promise<Record<string, unknown>[]> {
  await requireOrgMembership(idToken, caller, orgId, ['org_admin', 'plant_manager']);
  const rows = await fsRunQuery(
    idToken,
    'audit_logs',
    [
      { field: 'orgId', op: 'EQUAL', value: orgId },
      { field: 'adminUids', op: 'ARRAY_CONTAINS', value: caller.uid },
    ],
    40
  );
  return rows
    .map((r) => ({ id: r.id, ...r.data }))
    .sort((a, b) => Number((b as { createdAt?: number }).createdAt || 0) - Number((a as { createdAt?: number }).createdAt || 0));
}
