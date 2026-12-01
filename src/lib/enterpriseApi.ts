import type {
  AuditLogRecord,
  EnterpriseOverviewPayload,
  EnterpriseRole,
  IndustrialAssetRecord,
  OperationalRecordItem,
  OrganizationRecord,
  PlantFacilityRecord,
  TechnicalDocumentRecord,
  UserRoleRecord,
} from '../types/vtba';

export interface PalapaHealthStatus {
  status?: 'ok' | 'degraded';
  service?: string;
  agent?: string;
  vendor?: string;
  mode: 'external_palapa_api' | 'local_palapa_engine';
  externalConfigured: boolean;
  upstreamConfigured?: boolean;
  upstreamReachable?: boolean;
  upstreamStatus?: 'connected' | 'not_configured' | 'unreachable' | 'error';
  localFallbackEnabled: boolean;
  localPreviewAvailable?: boolean;
  model: string;
  capabilities?: Record<string, unknown> | null;
  timestamp?: string;
}

export type PalapaFloatingContextType =
  | 'general'
  | 'troubleshooting'
  | 'maintenance'
  | 'asset_health'
  | 'reliability'
  | 'process_engineering'
  | 'calculation'
  | 'document_qa'
  | 'safety_review';

export interface FloatingPalapaChatResponse {
  answer: string;
  summary: string;
  sources: (string | { title?: string; document?: string; section?: string; excerpt?: string; type?: string })[];
  insights: string[];
  recommended_actions: string[];
  assumptions: string[];
  limitations: string[];
  conversation_id: string;
  engine: 'external_palapa_api' | 'local_preview_engine';
  upstreamConfigured: boolean;
  upstreamReachable: boolean;
  upstreamStatus: 'connected' | 'not_configured' | 'unreachable' | 'error';
}

function asMs(raw: Record<string, unknown>, key: 'created' | 'updated'): number {
  const msVal = raw[`${key}AtMs`] ?? raw[`${key}At`];
  const n = Number(msVal);
  return Number.isFinite(n) && n > 0 ? n : Date.now();
}

function normalizeOrganization(raw: Record<string, unknown>): OrganizationRecord {
  return {
    id: String(raw.id || raw.orgId || ''),
    orgId: String(raw.orgId || raw.id || ''),
    name: String(raw.name || 'Enterprise Organization'),
    code: String(raw.code || 'ORG-01'),
    industry: String(raw.industry || 'General Manufacturing'),
    country: String(raw.country || 'Indonesia'),
    ownerUid: String(raw.ownerUid || ''),
    memberUids: Array.isArray(raw.memberUids) ? raw.memberUids.map(String) : [],
    isDemo: Boolean(raw.isDemo),
    aiExternalTransferAllowed: raw.aiExternalTransferAllowed !== false,
    confidentialAiPolicy:
      raw.confidentialAiPolicy === 'block_all_external'
        ? 'block_all_external'
        : 'redact_restricted',
    status: raw.status === 'suspended' ? 'suspended' : 'active',
    createdAtMs: asMs(raw, 'created'),
    updatedAtMs: asMs(raw, 'updated'),
  };
}

function normalizeMembership(raw: Record<string, unknown>): UserRoleRecord {
  const r = String(raw.role || 'viewer') as EnterpriseRole;
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    uid: String(raw.uid || ''),
    displayLabel: String(raw.displayLabel || ''),
    role: r,
    status: raw.status === 'revoked' ? 'revoked' : 'active',
    grantedBy: String(raw.grantedBy || ''),
    createdAtMs: asMs(raw, 'created'),
    updatedAtMs: asMs(raw, 'updated'),
  };
}

function normalizePlant(raw: Record<string, unknown>): PlantFacilityRecord {
  const st = String(raw.operatingStatus || 'operational');
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    memberUids: Array.isArray(raw.memberUids) ? raw.memberUids.map(String) : [],
    code: String(raw.code || 'PLT-01'),
    name: String(raw.name || 'Industrial Plant'),
    location: String(raw.location || 'Indonesia'),
    sector: String(raw.sector || 'General Manufacturing'),
    operatingStatus:
      st === 'turnaround' || st === 'commissioning' || st === 'standby' ? st : 'operational',
    description: String(raw.description || ''),
    isDemo: Boolean(raw.isDemo),
    createdBy: String(raw.createdBy || ''),
    createdAtMs: asMs(raw, 'created'),
    updatedAtMs: asMs(raw, 'updated'),
  };
}

function normalizeAsset(raw: Record<string, unknown>): IndustrialAssetRecord {
  const crit = String(raw.criticality || 'essential');
  const cond = String(raw.conditionStatus || 'normal');
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    plantId: String(raw.plantId || ''),
    memberUids: Array.isArray(raw.memberUids) ? raw.memberUids.map(String) : [],
    assetTag: String(raw.assetTag || ''),
    name: String(raw.name || 'Asset'),
    category: String(raw.category || 'Rotating Equipment'),
    equipmentType: String(raw.equipmentType || ''),
    manufacturerModel: String(raw.manufacturerModel || ''),
    criticality: crit === 'critical' || crit === 'standard' ? crit : 'essential',
    conditionStatus:
      cond === 'attention' || cond === 'warning' || cond === 'offline' ? cond : 'normal',
    designSpecs:
      raw.designSpecs && typeof raw.designSpecs === 'object'
        ? (raw.designSpecs as Record<string, string | number>)
        : {},
    serviceMedium: String(raw.serviceMedium || ''),
    notes: String(raw.notes || ''),
    isDemo: Boolean(raw.isDemo),
    createdBy: String(raw.createdBy || ''),
    createdAtMs: asMs(raw, 'created'),
    updatedAtMs: asMs(raw, 'updated'),
  };
}

function normalizeOpRecord(raw: Record<string, unknown>): OperationalRecordItem {
  const rt = String(raw.recordType || 'inspection_log');
  const sev = String(raw.severity || 'normal');
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    plantId: String(raw.plantId || ''),
    assetId: String(raw.assetId || ''),
    memberUids: Array.isArray(raw.memberUids) ? raw.memberUids.map(String) : [],
    recordType:
      rt === 'operating_reading' || rt === 'maintenance_event' || rt === 'process_note'
        ? rt
        : 'inspection_log',
    sourceLabel: raw.sourceLabel === 'manual_field_entry' ? 'manual_field_entry' : 'sample_simulated',
    isSimulated: raw.isSimulated !== false && raw.sourceLabel !== 'manual_field_entry',
    observedAt: String(raw.observedAt || ''),
    summary: String(raw.summary || ''),
    metrics:
      raw.metrics && typeof raw.metrics === 'object'
        ? (raw.metrics as Record<string, string | number>)
        : {},
    severity: sev === 'attention' || sev === 'warning' ? sev : 'normal',
    recordedBy: String(raw.recordedBy || ''),
    createdAtMs: asMs(raw, 'created'),
  };
}

function normalizeDoc(raw: Record<string, unknown>): TechnicalDocumentRecord {
  const dt = String(raw.docType || 'datasheet');
  const al = String(raw.accessLevel || 'org_all');
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    plantId: typeof raw.plantId === 'string' && raw.plantId ? raw.plantId : undefined,
    assetId: typeof raw.assetId === 'string' && raw.assetId ? raw.assetId : undefined,
    memberUids: Array.isArray(raw.memberUids) ? raw.memberUids.map(String) : [],
    title: String(raw.title || 'Document'),
    docType:
      dt === 'sop' ||
      dt === 'rca_summary' ||
      dt === 'inspection_report' ||
      dt === 'commercial_restricted'
        ? dt
        : 'datasheet',
    accessLevel:
      al === 'engineering_plus' || al === 'restricted_confidential' ? al : 'org_all',
    aiShareable: Boolean(raw.aiShareable),
    summary: String(raw.summary || ''),
    isDemo: Boolean(raw.isDemo),
    createdBy: String(raw.createdBy || ''),
    createdAtMs: asMs(raw, 'created'),
    updatedAtMs: asMs(raw, 'updated'),
  };
}

function normalizeAudit(raw: Record<string, unknown>): AuditLogRecord {
  const out = String(raw.outcome || 'allowed');
  return {
    id: String(raw.id || ''),
    orgId: String(raw.orgId || ''),
    actorUid: String(raw.actorUid || ''),
    action: String(raw.action || ''),
    targetType: String(raw.targetType || ''),
    targetId: String(raw.targetId || ''),
    outcome: out === 'denied' || out === 'redacted' ? out : 'allowed',
    details: String(raw.details || ''),
    createdAtMs: asMs(raw, 'created'),
  };
}

async function apiJson<T>(url: string, idToken: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${idToken}`,
      ...(init?.headers || {}),
    },
  });
  const payload = (await resp.json().catch(() => ({}))) as { error?: string } & T;
  if (!resp.ok) {
    throw new Error(payload.error || `Request failed (${resp.status})`);
  }
  return payload;
}

export async function fetchPalapaHealth(): Promise<PalapaHealthStatus> {
  const resp = await fetch('/api/palapa/health');
  if (!resp.ok) {
    throw new Error('Unable to verify PALAPA engine status.');
  }
  return (await resp.json()) as PalapaHealthStatus;
}

export async function sendFloatingPalapaChat(params: {
  message: string;
  context_type?: PalapaFloatingContextType;
  organization_id?: string | null;
  plant_id?: string | null;
  asset_id?: string | null;
  conversation_id?: string;
  page_context?: string;
  language?: 'en' | 'id' | 'auto';
  idToken?: string | null;
}): Promise<FloatingPalapaChatResponse> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (params.idToken) {
    headers.Authorization = `Bearer ${params.idToken}`;
  }

  const resp = await fetch('/api/palapa/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: params.message,
      context_type: params.context_type || 'general',
      organization_id: params.organization_id || 'standalone',
      ...(params.plant_id ? { plant_id: params.plant_id } : {}),
      ...(params.asset_id ? { asset_id: params.asset_id } : {}),
      ...(params.conversation_id ? { conversation_id: params.conversation_id } : {}),
      ...(params.page_context ? { page_context: params.page_context } : {}),
      ...(params.language ? { language: params.language } : {}),
    }),
  });

  const payload = (await resp.json().catch(() => ({}))) as { error?: string } & FloatingPalapaChatResponse;
  if (!resp.ok) {
    throw new Error(payload.error || `PALAPA request failed (${resp.status}).`);
  }
  return payload;
}

export async function listEnterpriseOrganizations(idToken: string): Promise<{
  organizations: OrganizationRecord[];
  memberships: UserRoleRecord[];
}> {
  const data = await apiJson<{
    organizations: Record<string, unknown>[];
    memberships: Record<string, unknown>[];
  }>('/api/enterprise/organizations', idToken);

  return {
    organizations: (data.organizations || []).map(normalizeOrganization),
    memberships: (data.memberships || []).map(normalizeMembership),
  };
}

export async function seedEnterpriseDemoWorkspace(idToken: string): Promise<{
  created: boolean;
  orgId: string;
  plantId: string;
  assetIds: string[];
}> {
  return apiJson('/api/enterprise/demo/seed', idToken, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function createOrganization(
  idToken: string,
  payload: {
    name: string;
    code: string;
    industry: string;
    country: string;
    aiExternalTransferAllowed: boolean;
  }
): Promise<OrganizationRecord> {
  const data = await apiJson<{ organization: Record<string, unknown> }>(
    '/api/enterprise/organizations',
    idToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return normalizeOrganization(data.organization);
}

export async function fetchOrganizationOverview(
  idToken: string,
  orgId: string
): Promise<EnterpriseOverviewPayload> {
  const data = await apiJson<{
    organization: Record<string, unknown>;
    membership: Record<string, unknown>;
    plants: Record<string, unknown>[];
    assets: Record<string, unknown>[];
    operationalRecords: Record<string, unknown>[];
    documents: Record<string, unknown>[];
    blockedRestrictedDocCount: number;
  }>(`/api/enterprise/orgs/${encodeURIComponent(orgId)}/overview`, idToken);

  return {
    organization: normalizeOrganization(data.organization),
    membership: normalizeMembership(data.membership),
    plants: (data.plants || []).map(normalizePlant),
    assets: (data.assets || []).map(normalizeAsset),
    operationalRecords: (data.operationalRecords || []).map(normalizeOpRecord),
    documents: (data.documents || []).map(normalizeDoc),
    blockedRestrictedDocCount: Number(data.blockedRestrictedDocCount || 0),
  };
}

export async function createPlant(
  idToken: string,
  orgId: string,
  payload: {
    code: string;
    name: string;
    location: string;
    sector: string;
    operatingStatus: 'operational' | 'turnaround' | 'commissioning' | 'standby';
    description?: string;
  }
): Promise<PlantFacilityRecord> {
  const data = await apiJson<{ plant: Record<string, unknown> }>(
    `/api/enterprise/orgs/${encodeURIComponent(orgId)}/plants`,
    idToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return normalizePlant(data.plant);
}

export async function createAsset(
  idToken: string,
  orgId: string,
  payload: {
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
): Promise<IndustrialAssetRecord> {
  const data = await apiJson<{ asset: Record<string, unknown> }>(
    `/api/enterprise/orgs/${encodeURIComponent(orgId)}/assets`,
    idToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return normalizeAsset(data.asset);
}

export async function fetchAssetDetail(
  idToken: string,
  orgId: string,
  assetId: string
): Promise<{
  organization: OrganizationRecord;
  role: EnterpriseRole;
  plant: PlantFacilityRecord | null;
  asset: IndustrialAssetRecord;
  operationalRecords: OperationalRecordItem[];
  documents: TechnicalDocumentRecord[];
  blockedConfidentialCount: number;
}> {
  const data = await apiJson<{
    organization: Record<string, unknown>;
    role: EnterpriseRole;
    plant: Record<string, unknown> | null;
    asset: Record<string, unknown>;
    operationalRecords: Record<string, unknown>[];
    documents: Record<string, unknown>[];
    blockedConfidentialCount: number;
  }>(
    `/api/enterprise/orgs/${encodeURIComponent(orgId)}/assets/${encodeURIComponent(assetId)}`,
    idToken
  );

  return {
    organization: normalizeOrganization(data.organization),
    role: data.role,
    plant: data.plant ? normalizePlant(data.plant) : null,
    asset: normalizeAsset(data.asset),
    operationalRecords: (data.operationalRecords || []).map(normalizeOpRecord),
    documents: (data.documents || []).map(normalizeDoc),
    blockedConfidentialCount: Number(data.blockedConfidentialCount || 0),
  };
}

export async function createOperationalRecord(
  idToken: string,
  orgId: string,
  payload: {
    plantId: string;
    assetId: string;
    recordType: 'inspection_log' | 'operating_reading' | 'maintenance_event' | 'process_note';
    observedAt: string;
    summary: string;
    severity: 'normal' | 'attention' | 'warning';
    metrics?: Record<string, string | number>;
  }
): Promise<OperationalRecordItem> {
  const data = await apiJson<{ record: Record<string, unknown> }>(
    `/api/enterprise/orgs/${encodeURIComponent(orgId)}/operational-records`,
    idToken,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return normalizeOpRecord(data.record);
}

export async function fetchOrganizationAuditLogs(
  idToken: string,
  orgId: string
): Promise<AuditLogRecord[]> {
  const data = await apiJson<{ auditLogs: Record<string, unknown>[] }>(
    `/api/enterprise/orgs/${encodeURIComponent(orgId)}/audit-logs`,
    idToken
  );
  return (data.auditLogs || []).map(normalizeAudit);
}
