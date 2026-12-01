import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Database,
  Factory,
  FileLock2,
  FileText,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  createAsset,
  createOperationalRecord,
  createOrganization,
  createPlant,
  fetchAssetDetail,
  fetchOrganizationAuditLogs,
  type PalapaHealthStatus,
} from '../lib/enterpriseApi';
import {
  INDUSTRY_VERTICALS,
  type AssessmentType,
  type AuditLogRecord,
  type EnterpriseActiveSelection,
  type EnterpriseOverviewPayload,
  type EnterpriseRole,
  type IndustrialAssetRecord,
  type OperationalRecordItem,
  type OrganizationRecord,
  type PlantFacilityRecord,
  type SiteLanguage,
  type TechnicalDocumentRecord,
  type UserRoleRecord,
  type WorkspaceSectionId,
} from '../types/vtba';

interface EnterpriseModulesViewProps {
  siteLang: SiteLanguage;
  activeSection: Extract<
    WorkspaceSectionId,
    'organizations' | 'plants' | 'assets' | 'operational-data'
  >;
  onSelectSection: (section: WorkspaceSectionId) => void;
  organizations: OrganizationRecord[];
  memberships: UserRoleRecord[];
  selection: EnterpriseActiveSelection;
  overview: EnterpriseOverviewPayload | null;
  palapaHealth: PalapaHealthStatus | null;
  loading: boolean;
  errorMessage: string | null;
  getIdToken: () => Promise<string | null>;
  onSelectOrganization: (orgId: string) => void;
  onSelectPlant: (plantId: string | null) => void;
  onSelectAsset: (assetId: string | null) => void;
  onSeedDemoWorkspace: () => Promise<void>;
  onRefreshOverview: () => Promise<void>;
  onAskMrPalapa: (opts: {
    organizationId?: string | null;
    plantId?: string | null;
    assetId?: string | null;
    contextTitle: string;
    promptSeed?: string;
  }) => void;
  onSendAssetToCalculator: (asset: IndustrialAssetRecord, calcType: AssessmentType) => void;
}

const ROLE_LABELS: Record<EnterpriseRole, string> = {
  org_admin: 'Organization Admin',
  plant_manager: 'Plant Manager',
  engineer: 'Engineer',
  operator: 'Operator',
  viewer: 'Viewer',
};

function conditionBadgeClass(status: IndustrialAssetRecord['conditionStatus']): string {
  switch (status) {
    case 'attention':
      return 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300';
    case 'warning':
      return 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300';
    case 'offline':
      return 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
    default:
      return 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
  }
}

function inferCalculatorType(asset: IndustrialAssetRecord): AssessmentType {
  const cat = `${asset.category} ${asset.equipmentType}`.toLowerCase();
  if (cat.includes('pump')) return 'pump_hydraulics';
  if (cat.includes('compressor')) return 'compressor_air';
  if (cat.includes('valve')) return 'control_valve';
  if (cat.includes('exchanger') || cat.includes('condenser')) return 'heat_exchanger';
  return 'universal_equipment';
}

export const EnterpriseContextHeaderBar: React.FC<{
  siteLang: SiteLanguage;
  organizations: OrganizationRecord[];
  selection: EnterpriseActiveSelection;
  overview: EnterpriseOverviewPayload | null;
  palapaHealth: PalapaHealthStatus | null;
  loading: boolean;
  onSelectOrganization: (orgId: string) => void;
  onSelectPlant: (plantId: string | null) => void;
  onSeedDemo: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onOpenMrPalapa: () => void;
}> = ({
  siteLang,
  organizations,
  selection,
  overview,
  palapaHealth,
  loading,
  onSelectOrganization,
  onSelectPlant,
  onSeedDemo,
  onRefresh,
  onOpenMrPalapa,
}) => {
  const isId = siteLang === 'id';
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedDemo();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <div className="min-w-[200px]">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#526477] dark:text-slate-400">
            {isId ? 'Organisasi / Klien Aktif' : 'Active Organization'}
          </div>
          {organizations.length > 0 ? (
            <select
              value={selection.organizationId || ''}
              onChange={(e) => onSelectOrganization(e.target.value)}
              className="mt-1 w-full px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
            >
              {organizations.map((org) => (
                <option key={org.orgId} value={org.orgId}>
                  {org.name} ({org.code})
                </option>
              ))}
            </select>
          ) : (
            <div className="mt-1 text-xs font-medium text-[#526477] dark:text-slate-300">
              {isId ? 'Belum ada organisasi aktif' : 'No enterprise tenant initialized'}
            </div>
          )}
        </div>

        {overview && overview.plants.length > 0 && (
          <div className="min-w-[190px]">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#526477] dark:text-slate-400">
              {isId ? 'Pabrik / Fasilitas' : 'Plant / Facility'}
            </div>
            <select
              value={selection.plantId || ''}
              onChange={(e) => onSelectPlant(e.target.value || null)}
              className="mt-1 w-full px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
            >
              <option value="">{isId ? 'Semua Fasilitas' : 'All Authorized Plants'}</option>
              {overview.plants.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.code} · {pl.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {overview && (
          <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 text-[11px]">
            <span className="px-2 py-1 rounded border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-800 font-semibold text-[#101E3A] dark:text-slate-200">
              Role: {ROLE_LABELS[overview.membership.role]}
            </span>
            <span
              className={`px-2 py-1 rounded border font-medium ${
                overview.organization.aiExternalTransferAllowed
                  ? 'border-sky-200 bg-sky-50 text-[#1686C8] dark:border-sky-900 dark:bg-sky-950/40 dark:text-[#38BDF8]'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
              }`}
            >
              {overview.organization.aiExternalTransferAllowed
                ? 'PALAPA Policy: Restricted Docs Redacted'
                : 'PALAPA Policy: External AI Blocked'}
            </span>
            {palapaHealth && (
              <span className="px-2 py-1 rounded border border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300">
                Engine:{' '}
                {palapaHealth.mode === 'external_palapa_api'
                  ? 'PALAPA External API'
                  : 'PALAPA Integrated Engine'}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {organizations.length === 0 && (
          <button
            type="button"
            disabled={seeding || loading}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] disabled:opacity-60 transition-colors"
          >
            <Database className="w-3.5 h-3.5" />
            {seeding
              ? isId
                ? 'Menyiapkan Demo...'
                : 'Initializing Demo...'
              : isId
              ? 'Muat Demo MVP Pabrik'
              : 'Initialize Demo Plant Workspace'}
          </button>
        )}

        {overview && (
          <button
            type="button"
            disabled={loading}
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8] disabled:opacity-50"
            title={isId ? 'Muat ulang konteks perusahaan' : 'Refresh enterprise data'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {isId ? 'Segarkan' : 'Refresh'}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenMrPalapa}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}
        </button>
      </div>
    </div>
  );
};

export const EnterpriseModulesView: React.FC<EnterpriseModulesViewProps> = ({
  siteLang,
  activeSection,
  onSelectSection,
  organizations,
  memberships,
  selection,
  overview,
  palapaHealth,
  loading,
  errorMessage,
  getIdToken,
  onSelectOrganization,
  onSelectPlant,
  onSelectAsset,
  onSeedDemoWorkspace,
  onRefreshOverview,
  onAskMrPalapa,
  onSendAssetToCalculator,
}) => {
  const isId = siteLang === 'id';

  // Local module state
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Organization form
  const [showOrgForm, setShowOrgForm] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgCode, setOrgCode] = useState('ORG-02');
  const [orgIndustry, setOrgIndustry] = useState<string>(INDUSTRY_VERTICALS[2]);
  const [orgCountry, setOrgCountry] = useState('Indonesia');
  const [orgAiAllowed, setOrgAiAllowed] = useState(true);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  // Plant form
  const [showPlantForm, setShowPlantForm] = useState(false);
  const [plantCode, setPlantCode] = useState('PLT-02');
  const [plantName, setPlantName] = useState('');
  const [plantLocation, setPlantLocation] = useState('Cilegon, Banten, Indonesia');
  const [plantSector, setPlantSector] = useState<string>(
    overview?.organization.industry || 'Chemical & Petrochemical'
  );
  const [plantStatus, setPlantStatus] =
    useState<PlantFacilityRecord['operatingStatus']>('operational');
  const [plantDesc, setPlantDesc] = useState('');

  // Asset Register filter & form
  const [assetSearch, setAssetSearch] = useState('');
  const [assetConditionFilter, setAssetConditionFilter] = useState<string>('all');
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [assetTag, setAssetTag] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetCategory, setAssetCategory] = useState('Pumps');
  const [assetEquipType, setAssetEquipType] = useState('Centrifugal Process Pump');
  const [assetModel, setAssetModel] = useState('');
  const [assetCriticality, setAssetCriticality] =
    useState<IndustrialAssetRecord['criticality']>('essential');
  const [assetCondition, setAssetCondition] =
    useState<IndustrialAssetRecord['conditionStatus']>('normal');
  const [assetMedium, setAssetMedium] = useState('');
  const [assetNotes, setAssetNotes] = useState('');

  // Selected Asset Live Detail
  const [assetDetailLoading, setAssetDetailLoading] = useState(false);
  const [selectedAssetDetail, setSelectedAssetDetail] = useState<{
    asset: IndustrialAssetRecord;
    plant: PlantFacilityRecord | null;
    operationalRecords: OperationalRecordItem[];
    documents: TechnicalDocumentRecord[];
    blockedConfidentialCount: number;
  } | null>(null);

  // Operational data log form & filter
  const [opFilterAssetId, setOpFilterAssetId] = useState<string>('all');
  const [opRecordType, setOpRecordType] =
    useState<OperationalRecordItem['recordType']>('inspection_log');
  const [opTargetAssetId, setOpTargetAssetId] = useState<string>('');
  const [opObservedAt, setOpObservedAt] = useState<string>(() =>
    new Date().toISOString().slice(0, 16).replace('T', ' ')
  );
  const [opSeverity, setOpSeverity] =
    useState<OperationalRecordItem['severity']>('normal');
  const [opSummary, setOpSummary] = useState('');
  const [opMetricKey, setOpMetricKey] = useState('vibrationMmS');
  const [opMetricVal, setOpMetricVal] = useState('');

  const activeOrgId = selection.organizationId;
  const activeRole: EnterpriseRole = overview?.membership.role || 'viewer';
  const canManageOrgOrPlant = activeRole === 'org_admin' || activeRole === 'plant_manager';
  const canCreateAsset =
    activeRole === 'org_admin' || activeRole === 'plant_manager' || activeRole === 'engineer';
  const canLogOps = canCreateAsset || activeRole === 'operator';

  useEffect(() => {
    setActionError(null);
    setActionNotice(null);
  }, [activeSection, activeOrgId]);

  useEffect(() => {
    if (!overview) return;
    if (!opTargetAssetId && overview.assets.length > 0) {
      setOpTargetAssetId(overview.assets[0].id);
    }
  }, [overview, opTargetAssetId]);

  useEffect(() => {
    if (activeSection !== 'organizations' || !activeOrgId || !canManageOrgOrPlant) {
      setAuditLogs([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingAudit(true);
      try {
        const token = await getIdToken();
        if (!token || cancelled) return;
        const logs = await fetchOrganizationAuditLogs(token, activeOrgId);
        if (!cancelled) setAuditLogs(logs);
      } catch {
        if (!cancelled) setAuditLogs([]);
      } finally {
        if (!cancelled) setLoadingAudit(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSection, activeOrgId, canManageOrgOrPlant, getIdToken]);

  useEffect(() => {
    if (!activeOrgId || !selection.assetId) {
      setSelectedAssetDetail(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setAssetDetailLoading(true);
      try {
        const token = await getIdToken();
        if (!token || cancelled) return;
        const detail = await fetchAssetDetail(token, activeOrgId, selection.assetId!);
        if (!cancelled) {
          setSelectedAssetDetail({
            asset: detail.asset,
            plant: detail.plant,
            operationalRecords: detail.operationalRecords,
            documents: detail.documents,
            blockedConfidentialCount: detail.blockedConfidentialCount,
          });
        }
      } catch {
        if (!cancelled) setSelectedAssetDetail(null);
      } finally {
        if (!cancelled) setAssetDetailLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeOrgId, selection.assetId, getIdToken]);

  const filteredAssets = useMemo(() => {
    const list = overview?.assets || [];
    const q = assetSearch.trim().toLowerCase();
    return list.filter((a) => {
      if (selection.plantId && a.plantId !== selection.plantId) return false;
      if (assetConditionFilter !== 'all' && a.conditionStatus !== assetConditionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.assetTag.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.equipmentType.toLowerCase().includes(q)
      );
    });
  }, [overview?.assets, selection.plantId, assetConditionFilter, assetSearch]);

  const filteredOps = useMemo(() => {
    const list = overview?.operationalRecords || [];
    return list.filter((rec) => {
      if (selection.plantId && rec.plantId !== selection.plantId) return false;
      if (opFilterAssetId !== 'all' && rec.assetId !== opFilterAssetId) return false;
      return true;
    });
  }, [overview?.operationalRecords, selection.plantId, opFilterAssetId]);

  const plantNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of overview?.plants || []) {
      map[p.id] = `${p.code} · ${p.name}`;
    }
    return map;
  }, [overview?.plants]);

  const assetTagMap = useMemo(() => {
    const map: Record<string, IndustrialAssetRecord> = {};
    for (const a of overview?.assets || []) {
      map[a.id] = a;
    }
    return map;
  }, [overview?.assets]);

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    setSubmitting(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const created = await createOrganization(token, {
        name: orgName.trim(),
        code: orgCode.trim() || 'ORG-NEW',
        industry: orgIndustry,
        country: orgCountry.trim() || 'Indonesia',
        aiExternalTransferAllowed: orgAiAllowed,
      });
      setOrgName('');
      setShowOrgForm(false);
      setActionNotice(`Organization "${created.name}" registered.`);
      onSelectOrganization(created.orgId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to create organization.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePlant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrgId || !plantName.trim()) return;
    setSubmitting(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const created = await createPlant(token, activeOrgId, {
        code: plantCode.trim() || 'PLT-NEW',
        name: plantName.trim(),
        location: plantLocation.trim() || 'Indonesia',
        sector: plantSector,
        operatingStatus: plantStatus,
        description: plantDesc.trim(),
      });
      setPlantName('');
      setPlantDesc('');
      setShowPlantForm(false);
      setActionNotice(`Plant "${created.name}" created.`);
      await onRefreshOverview();
      onSelectPlant(created.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to create plant.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPlantId = selection.plantId || overview?.plants[0]?.id;
    if (!activeOrgId || !targetPlantId || !assetTag.trim() || !assetName.trim()) {
      setActionError('Select a plant and provide both Asset Tag and Asset Name.');
      return;
    }
    setSubmitting(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const created = await createAsset(token, activeOrgId, {
        plantId: targetPlantId,
        assetTag: assetTag.trim(),
        name: assetName.trim(),
        category: assetCategory,
        equipmentType: assetEquipType.trim() || assetCategory,
        manufacturerModel: assetModel.trim() || 'Standard Industrial Spec',
        criticality: assetCriticality,
        conditionStatus: assetCondition,
        serviceMedium: assetMedium.trim() || 'Process Fluid',
        notes: assetNotes.trim(),
      });
      setAssetTag('');
      setAssetName('');
      setAssetModel('');
      setAssetMedium('');
      setAssetNotes('');
      setShowAssetForm(false);
      setActionNotice(`Asset "${created.assetTag} · ${created.name}" added to register.`);
      await onRefreshOverview();
      onSelectAsset(created.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to register asset.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateOperationalLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrgId || !opTargetAssetId || !opSummary.trim()) {
      setActionError('Select an asset and enter an observation summary.');
      return;
    }
    const targetAsset = assetTagMap[opTargetAssetId];
    if (!targetAsset) return;
    setSubmitting(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required.');
      const metrics: Record<string, string | number> = {};
      if (opMetricKey.trim() && opMetricVal.trim()) {
        const num = Number(opMetricVal);
        metrics[opMetricKey.trim()] = Number.isFinite(num) ? num : opMetricVal.trim();
      }
      await createOperationalRecord(token, activeOrgId, {
        plantId: targetAsset.plantId,
        assetId: targetAsset.id,
        recordType: opRecordType,
        observedAt: opObservedAt.trim() || new Date().toISOString().slice(0, 16),
        summary: opSummary.trim(),
        severity: opSeverity,
        metrics,
      });
      setOpSummary('');
      setOpMetricVal('');
      setActionNotice(`Manual field observation logged for ${targetAsset.assetTag}.`);
      await onRefreshOverview();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to log operational observation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-5">
      <EnterpriseContextHeaderBar
        siteLang={siteLang}
        organizations={organizations}
        selection={selection}
        overview={overview}
        palapaHealth={palapaHealth}
        loading={loading}
        onSelectOrganization={onSelectOrganization}
        onSelectPlant={onSelectPlant}
        onSeedDemo={onSeedDemoWorkspace}
        onRefresh={onRefreshOverview}
        onOpenMrPalapa={() => {
          const activeAsset = selection.assetId ? assetTagMap[selection.assetId] : undefined;
          onAskMrPalapa({
            organizationId: selection.organizationId,
            plantId: selection.plantId,
            assetId: selection.assetId,
            contextTitle: activeAsset
              ? `${activeAsset.assetTag} · ${activeAsset.name}`
              : overview?.organization.name || 'Enterprise Advisory',
          });
        }}
      />

      {(errorMessage || actionError) && (
        <div className="px-4 py-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{actionError || errorMessage}</span>
        </div>
      )}

      {actionNotice && (
        <div className="px-4 py-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {!overview && !loading && (
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-8 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-[#1686C8]">
            VALNUSA ENTERPRISE MVP
          </div>
          <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
            {isId
              ? 'Inisialisasi Organisasi, Pabrik & Register Aset Demo'
              : 'Initialize Demo Enterprise Tenant & Industrial Asset Register'}
          </h2>
          <p className="text-sm text-[#526477] dark:text-slate-300 max-w-2xl leading-relaxed">
            {isId
              ? 'Muat 1 organisasi sampel (PT Nusantara Aromatics & Energy), 1 pabrik (Cilegon Aromatics & Utilities Plant), 5 aset industri, catatan operasional sampel bertanda simulasi, dan 4 dokumen teknis dengan kontrol akses RBAC.'
              : 'Provision 1 sample enterprise tenant (PT Nusantara Aromatics & Energy), 1 plant facility (Cilegon Aromatics & Utilities Plant), 5 industrial assets, explicitly labeled sample operational records, and 4 technical documents including RBAC-restricted confidentiality.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void onSeedDemoWorkspace()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
            >
              <Database className="w-4 h-4" />
              {isId ? 'Muat Workspace Demo Sekarang' : 'Initialize Sample Demo Workspace'}
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectSection('organizations');
                setShowOrgForm(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
            >
              <Plus className="w-4 h-4" />
              {isId ? 'Buat Organisasi Baru' : 'Create Custom Organization'}
            </button>
          </div>
        </div>
      )}

      {/* MODULE: ORGANIZATION / CUSTOMER */}
      {activeSection === 'organizations' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#1686C8]" />
                  {isId ? 'Manajemen Organisasi & Klien' : 'Organization & Customer Management'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Pemisahan tenant terverifikasi server, kebijakan data AI rahasia, dan audit akses PALAPA.'
                    : 'Server-verified multi-tenant isolation, confidential AI data governance, and PALAPA access audit logs.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOrgForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] dark:bg-[#1686C8] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {isId ? 'Tambah Organisasi' : 'Register Organization'}
              </button>
            </div>

            {showOrgForm && (
              <form
                onSubmit={handleCreateOrganization}
                className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder={isId ? 'Nama Perusahaan / Organisasi' : 'Organization / Client Name'}
                  className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={orgCode}
                  onChange={(e) => setOrgCode(e.target.value)}
                  placeholder="Code (e.g. ORG-02)"
                  className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <select
                  value={orgIndustry}
                  onChange={(e) => setOrgIndustry(e.target.value)}
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  {INDUSTRY_VERTICALS.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={orgCountry}
                  onChange={(e) => setOrgCountry(e.target.value)}
                  placeholder="Country"
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <label className="md:col-span-9 flex items-center gap-2 text-xs text-[#526477] dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={orgAiAllowed}
                    onChange={(e) => setOrgAiAllowed(e.target.checked)}
                    className="rounded border-slate-300 text-[#1686C8]"
                  />
                  <span>
                    Allow authorized non-restricted asset context to be analyzed by PALAPA Intelligence Engine (restricted confidential documents remain excluded).
                  </span>
                </label>
                <div className="md:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-60"
                  >
                    {submitting ? 'Saving...' : 'Create Organization'}
                  </button>
                </div>
              </form>
            )}

            {organizations.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {organizations.map((org) => {
                  const mem = memberships.find((m) => m.orgId === org.orgId);
                  const isActive = org.orgId === activeOrgId;
                  return (
                    <div
                      key={org.orgId}
                      className={`p-4 rounded-xl border transition-colors ${
                        isActive
                          ? 'border-[#1686C8] bg-[#F6F9FC] dark:bg-slate-800/70'
                          : 'border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">
                            {org.code} · {org.industry}
                          </div>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#101E3A] dark:text-white">
                            {org.name}
                          </h3>
                          <div className="mt-1 text-xs text-[#526477] dark:text-slate-400">
                            {org.country} · Role: {mem ? ROLE_LABELS[mem.role] : 'Member'}
                          </div>
                        </div>
                        {!isActive ? (
                          <button
                            type="button"
                            onClick={() => onSelectOrganization(org.orgId)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 hover:border-[#1686C8]"
                          >
                            Switch
                          </button>
                        ) : (
                          <span className="px-2.5 py-1 text-[11px] font-semibold rounded border border-[#1686C8]/40 text-[#1686C8] dark:text-[#38BDF8]">
                            Active Tenant
                          </span>
                        )}
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526477] dark:text-slate-400">
                        <span>
                          AI Policy: {org.aiExternalTransferAllowed ? 'Redact Restricted' : 'Strict Local Only'}
                        </span>
                        <span>{org.isDemo ? 'Sample Demo Tenant' : 'Enterprise Tenant'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Governance & Audit Log Table */}
          {overview && (
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#1686C8]" />
                    {isId ? 'Log Audit Akses & Konteks PALAPA' : 'Enterprise & PALAPA Access Audit Trail'}
                  </h2>
                  <p className="text-xs text-[#526477] dark:text-slate-400">
                    Recorded server-side whenever organization overview, asset registers, confidential filters, or PALAPA context envelopes are accessed.
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#526477] dark:text-slate-400">
                  {auditLogs.length} entries
                </span>
              </div>

              {!canManageOrgOrPlant ? (
                <div className="text-xs text-[#526477] dark:text-slate-400 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Audit trail is restricted to Organization Admin and Plant Manager roles.
                </div>
              ) : loadingAudit ? (
                <div className="text-xs text-[#526477] dark:text-slate-400">Loading audit logs...</div>
              ) : auditLogs.length === 0 ? (
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  No audit events recorded yet for this tenant.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">Timestamp</th>
                        <th className="py-2 pr-3 font-semibold">Action</th>
                        <th className="py-2 pr-3 font-semibold">Outcome</th>
                        <th className="py-2 font-semibold">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {auditLogs.slice(0, 15).map((log) => (
                        <tr key={log.id}>
                          <td className="py-2 pr-3 font-mono tabular-nums text-[11px] text-[#526477] dark:text-slate-400 whitespace-nowrap">
                            {new Date(log.createdAtMs).toLocaleString()}
                          </td>
                          <td className="py-2 pr-3 font-mono font-semibold text-[#101E3A] dark:text-slate-200 whitespace-nowrap">
                            {log.action}
                          </td>
                          <td className="py-2 pr-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                                log.outcome === 'denied'
                                  ? 'border-red-300 bg-red-50 text-red-700'
                                  : log.outcome === 'redacted'
                                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                                  : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {log.outcome}
                            </span>
                          </td>
                          <td className="py-2 text-[#526477] dark:text-slate-300">{log.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODULE: PLANT / FACILITY */}
      {activeSection === 'plants' && overview && (
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                <Factory className="w-5 h-5 text-[#1686C8]" />
                {isId ? 'Manajemen Pabrik & Fasilitas' : 'Plant & Facility Directory'}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                {overview.organization.name} ·{' '}
                <span className="tabular-nums">{overview.plants.length}</span>{' '}
                {isId ? 'fasilitas terotorisasi' : 'authorized plant facilities'}
              </p>
            </div>
            {canManageOrgOrPlant && (
              <button
                type="button"
                onClick={() => setShowPlantForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] dark:bg-[#1686C8]"
              >
                <Plus className="w-3.5 h-3.5" />
                {isId ? 'Tambah Pabrik' : 'Add Plant Facility'}
              </button>
            )}
          </div>

          {showPlantForm && canManageOrgOrPlant && (
            <form
              onSubmit={handleCreatePlant}
              className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <input
                type="text"
                required
                value={plantCode}
                onChange={(e) => setPlantCode(e.target.value)}
                placeholder="Code (PLT-02)"
                className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                required
                value={plantName}
                onChange={(e) => setPlantName(e.target.value)}
                placeholder="Plant / Facility Name"
                className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                value={plantLocation}
                onChange={(e) => setPlantLocation(e.target.value)}
                placeholder="Location"
                className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <select
                value={plantStatus}
                onChange={(e) =>
                  setPlantStatus(e.target.value as PlantFacilityRecord['operatingStatus'])
                }
                className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="operational">Operational</option>
                <option value="turnaround">Turnaround</option>
                <option value="commissioning">Commissioning</option>
                <option value="standby">Standby</option>
              </select>
              <select
                value={plantSector}
                onChange={(e) => setPlantSector(e.target.value)}
                className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {INDUSTRY_VERTICALS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={plantDesc}
                onChange={(e) => setPlantDesc(e.target.value)}
                placeholder="Brief facility scope / process description"
                className="md:col-span-6 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={submitting}
                className="md:col-span-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
              >
                {submitting ? 'Saving...' : 'Save Plant'}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {overview.plants.map((plant) => {
              const plantAssets = overview.assets.filter((a) => a.plantId === plant.id);
              const attentionCount = plantAssets.filter(
                (a) => a.conditionStatus !== 'normal'
              ).length;
              const isSelected = selection.plantId === plant.id;
              return (
                <div
                  key={plant.id}
                  className={`p-5 rounded-xl border space-y-3 ${
                    isSelected
                      ? 'border-[#1686C8] bg-[#F6F9FC] dark:bg-slate-800/60'
                      : 'border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">
                        {plant.code} · {plant.sector}
                      </div>
                      <h2 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                        {plant.name}
                      </h2>
                      <div className="text-xs text-[#526477] dark:text-slate-400">
                        {plant.location}
                      </div>
                    </div>
                    <span className="px-2 py-1 text-[11px] font-semibold uppercase rounded border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {plant.operatingStatus}
                    </span>
                  </div>
                  {plant.description && (
                    <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                      {plant.description}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-[#526477] dark:text-slate-400">Registered Assets:</span>{' '}
                      <strong className="font-mono tabular-nums text-[#101E3A] dark:text-white">
                        {plantAssets.length}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#526477] dark:text-slate-400">Attention Items:</span>{' '}
                      <strong className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                        {attentionCount}
                      </strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlant(plant.id);
                        onSelectSection('assets');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] dark:bg-[#1686C8]"
                    >
                      Open Plant Asset Register
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskMrPalapa({
                          organizationId: overview.organization.orgId,
                          plantId: plant.id,
                          assetId: null,
                          contextTitle: `${plant.code} · ${plant.name}`,
                          promptSeed: `Review the current asset register and sample operational observations for ${plant.name}, and highlight priority reliability checks.`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#1686C8]" />
                      Ask Mr. Palapa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE: ASSET REGISTER */}
      {activeSection === 'assets' && overview && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#1686C8]" />
                  {isId ? 'Register Aset Industri' : 'Industrial Asset Register'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                  Select an equipment tag to inspect design parameters, field observations, authorized documents, or analyze with Mr. Palapa.
                </p>
              </div>
              {canCreateAsset && (
                <button
                  type="button"
                  onClick={() => setShowAssetForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] dark:bg-[#1686C8]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isId ? 'Daftarkan Aset' : 'Register Asset'}
                </button>
              )}
            </div>

            {showAssetForm && canCreateAsset && (
              <form
                onSubmit={handleCreateAsset}
                className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 grid grid-cols-1 md:grid-cols-12 gap-3"
              >
                <input
                  type="text"
                  required
                  value={assetTag}
                  onChange={(e) => setAssetTag(e.target.value)}
                  placeholder="Asset Tag (e.g. P-102B)"
                  className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  required
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder="Equipment Name"
                  className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <select
                  value={assetCategory}
                  onChange={(e) => setAssetCategory(e.target.value)}
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="Pumps">Pumps</option>
                  <option value="Compressors">Compressors</option>
                  <option value="Valves & Flow Control">Valves &amp; Flow Control</option>
                  <option value="Heat Exchangers">Heat Exchangers</option>
                  <option value="Integrated Skid Systems">Integrated Skid Systems</option>
                  <option value="Instrumentation & Control">Instrumentation &amp; Control</option>
                </select>
                <select
                  value={assetCriticality}
                  onChange={(e) =>
                    setAssetCriticality(e.target.value as IndustrialAssetRecord['criticality'])
                  }
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="critical">Critical</option>
                  <option value="essential">Essential</option>
                  <option value="standard">Standard</option>
                </select>
                <input
                  type="text"
                  value={assetEquipType}
                  onChange={(e) => setAssetEquipType(e.target.value)}
                  placeholder="Equipment Type (e.g. API 610 OH2)"
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={assetModel}
                  onChange={(e) => setAssetModel(e.target.value)}
                  placeholder="Manufacturer / Model"
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={assetMedium}
                  onChange={(e) => setAssetMedium(e.target.value)}
                  placeholder="Service Medium (e.g. Cooling Water 32 C)"
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <select
                  value={assetCondition}
                  onChange={(e) =>
                    setAssetCondition(e.target.value as IndustrialAssetRecord['conditionStatus'])
                  }
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="normal">Condition: Normal</option>
                  <option value="attention">Condition: Attention</option>
                  <option value="warning">Condition: Warning</option>
                  <option value="offline">Condition: Offline</option>
                </select>
                <input
                  type="text"
                  value={assetNotes}
                  onChange={(e) => setAssetNotes(e.target.value)}
                  placeholder="Engineering notes or reliability context"
                  className="md:col-span-10 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="md:col-span-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
                >
                  {submitting ? 'Saving...' : 'Save Asset'}
                </button>
              </form>
            )}

            {/* Search & Condition Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                  placeholder={isId ? 'Cari tag, nama, kategori...' : 'Search by tag, equipment name, or category...'}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                />
              </div>
              <select
                value={assetConditionFilter}
                onChange={(e) => setAssetConditionFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
              >
                <option value="all">All Conditions ({overview.assets.length})</option>
                <option value="normal">Normal</option>
                <option value="attention">Attention</option>
                <option value="warning">Warning</option>
                <option value="offline">Offline</option>
              </select>
            </div>

            {/* Split Table & Detail View */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-7 overflow-x-auto border border-[#DCE4EE] dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#F6F9FC] dark:bg-slate-950 border-b border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-400">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Tag</th>
                      <th className="py-2.5 px-3 font-semibold">Equipment</th>
                      <th className="py-2.5 px-3 font-semibold">Category</th>
                      <th className="py-2.5 px-3 font-semibold">Condition</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredAssets.map((asset) => {
                      const isSelected = selection.assetId === asset.id;
                      return (
                        <tr
                          key={asset.id}
                          onClick={() => onSelectAsset(asset.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#EAF4FB]/70 dark:bg-sky-950/30'
                              : 'hover:bg-[#F6F9FC] dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-3 px-3 font-mono font-bold text-[#101E3A] dark:text-white whitespace-nowrap">
                            {asset.assetTag}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-[#101E3A] dark:text-white">
                              {asset.name}
                            </div>
                            <div className="text-[11px] text-[#526477] dark:text-slate-400">
                              {plantNameMap[asset.plantId] || asset.plantId}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[#526477] dark:text-slate-300">
                            {asset.category}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${conditionBadgeClass(
                                asset.conditionStatus
                              )}`}
                            >
                              {asset.conditionStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectAsset(asset.id);
                                onAskMrPalapa({
                                  organizationId: asset.orgId,
                                  plantId: asset.plantId,
                                  assetId: asset.id,
                                  contextTitle: `${asset.assetTag} · ${asset.name}`,
                                  promptSeed: `Analyze ${asset.assetTag} (${asset.name}) based on its authorized design specs, sample/field operational logs, and technical documents.`,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded border border-[#1686C8]/40 text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8] hover:text-white transition-colors"
                            >
                              <Sparkles className="w-3 h-3" />
                              Mr. Palapa
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredAssets.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-[#526477] dark:text-slate-400">
                          No assets match the current filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Selected Asset Detail Pane */}
              <div className="xl:col-span-5 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 bg-[#F6F9FC] dark:bg-slate-950 space-y-4">
                {!selection.assetId ? (
                  <div className="py-10 text-center space-y-2">
                    <Cpu className="w-6 h-6 text-[#1686C8] mx-auto" />
                    <div className="text-sm font-semibold text-[#101E3A] dark:text-white">
                      Select an Asset Tag
                    </div>
                    <p className="text-xs text-[#526477] dark:text-slate-400">
                      Click any asset row on the left to inspect design specifications, operational logs, and authorized technical references.
                    </p>
                  </div>
                ) : assetDetailLoading ? (
                  <div className="py-10 text-center text-xs text-[#526477] dark:text-slate-400">
                    Verifying tenant authorization and loading asset details...
                  </div>
                ) : selectedAssetDetail ? (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">
                          {selectedAssetDetail.asset.assetTag} · {selectedAssetDetail.asset.criticality.toUpperCase()}
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                          {selectedAssetDetail.asset.name}
                        </h2>
                        <div className="text-xs text-[#526477] dark:text-slate-400">
                          {selectedAssetDetail.asset.equipmentType} · {selectedAssetDetail.asset.manufacturerModel}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${conditionBadgeClass(
                          selectedAssetDetail.asset.conditionStatus
                        )}`}
                      >
                        {selectedAssetDetail.asset.conditionStatus}
                      </span>
                    </div>

                    <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                      <strong className="text-[#101E3A] dark:text-white">Service:</strong>{' '}
                      {selectedAssetDetail.asset.serviceMedium}
                      {selectedAssetDetail.asset.notes && (
                        <div className="mt-1">{selectedAssetDetail.asset.notes}</div>
                      )}
                    </div>

                    {/* Design Specs */}
                    {Object.keys(selectedAssetDetail.asset.designSpecs || {}).length > 0 && (
                      <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-slate-400 mb-2">
                          Design Specifications
                        </div>
                        <dl className="grid grid-cols-2 gap-2 text-xs">
                          {Object.entries(selectedAssetDetail.asset.designSpecs).map(([k, v]) => (
                            <div key={k} className="min-w-0">
                              <dt className="text-[11px] text-[#526477] dark:text-slate-400 truncate">
                                {k}
                              </dt>
                              <dd className="font-mono tabular-nums font-semibold text-[#101E3A] dark:text-white truncate">
                                {String(v)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    {/* Operational Records on Asset */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-slate-400">
                        Operational &amp; Inspection Logs ({selectedAssetDetail.operationalRecords.length})
                      </div>
                      {selectedAssetDetail.operationalRecords.slice(0, 3).map((rec) => (
                        <div
                          key={rec.id}
                          className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-mono text-[#526477] dark:text-slate-400">
                              {rec.observedAt}
                            </span>
                            <span className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-semibold">
                              {rec.isSimulated ? 'Sample / Simulated' : 'Manual Field Entry'}
                            </span>
                          </div>
                          <p className="text-[#101E3A] dark:text-slate-200">{rec.summary}</p>
                        </div>
                      ))}
                    </div>

                    {/* Authorized Documents */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-slate-400">
                        Authorized Technical Documents ({selectedAssetDetail.documents.length})
                      </div>
                      {selectedAssetDetail.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 text-xs"
                        >
                          <div className="font-semibold text-[#101E3A] dark:text-white">
                            {doc.title}
                          </div>
                          <div className="text-[11px] text-[#526477] dark:text-slate-400 mt-0.5">
                            {doc.accessLevel} · {doc.aiShareable ? 'PALAPA Authorized' : 'Excluded from External AI'}
                          </div>
                        </div>
                      ))}
                      {selectedAssetDetail.blockedConfidentialCount > 0 && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                          <FileLock2 className="w-3.5 h-3.5" />
                          <span>
                            {selectedAssetDetail.blockedConfidentialCount} restricted confidential document(s) hidden by role policy.
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DCE4EE] dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() =>
                          onAskMrPalapa({
                            organizationId: selectedAssetDetail.asset.orgId,
                            plantId: selectedAssetDetail.asset.plantId,
                            assetId: selectedAssetDetail.asset.id,
                            contextTitle: `${selectedAssetDetail.asset.assetTag} · ${selectedAssetDetail.asset.name}`,
                            promptSeed: `Evaluate asset ${selectedAssetDetail.asset.assetTag} (${selectedAssetDetail.asset.name}): review current observations, identify missing field checks, and propose practical corrective options.`,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Ask Mr. Palapa about Asset
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSendAssetToCalculator(
                            selectedAssetDetail.asset,
                            inferCalculatorType(selectedAssetDetail.asset)
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
                      >
                        <Calculator className="w-3.5 h-3.5 text-[#1686C8]" />
                        Calculator
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODULE: BASIC OPERATIONAL DATA & AUTHORIZED TECHNICAL DOCUMENTS */}
      {activeSection === 'operational-data' && overview && (
        <div className="space-y-5">
          {/* Honest Scope Banner */}
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-4 py-3 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <Activity className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
            <div>
              <strong className="font-semibold">MVP Data Scope Notice:</strong> Operational logs marked{' '}
              <span className="font-mono">Sample / Simulated</span> represent demonstration plant context rather than live PLC/SCADA sensor streams. Engineers and operators can append real{' '}
              <span className="font-mono">Manual Field Entry</span> observations below.
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Operational Records List + Logger */}
            <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-lg font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-[#1686C8]" />
                    {isId ? 'Catatan Operasional & Inspeksi Lapangan' : 'Basic Operational & Field Log Data'}
                  </h1>
                  <p className="text-xs text-[#526477] dark:text-slate-400">
                    {filteredOps.length} authorized records in active scope
                  </p>
                </div>
                <select
                  value={opFilterAssetId}
                  onChange={(e) => setOpFilterAssetId(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950"
                >
                  <option value="all">All Assets</option>
                  {overview.assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.assetTag} · {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {canLogOps && overview.assets.length > 0 && (
                <form
                  onSubmit={handleCreateOperationalLog}
                  className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                  <div className="md:col-span-12 text-xs font-semibold text-[#101E3A] dark:text-white">
                    Log Manual Field Observation
                  </div>
                  <select
                    value={opTargetAssetId}
                    onChange={(e) => setOpTargetAssetId(e.target.value)}
                    className="md:col-span-5 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {overview.assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.assetTag} · {a.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={opRecordType}
                    onChange={(e) =>
                      setOpRecordType(e.target.value as OperationalRecordItem['recordType'])
                    }
                    className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="inspection_log">Inspection Log</option>
                    <option value="operating_reading">Operating Reading</option>
                    <option value="maintenance_event">Maintenance Event</option>
                    <option value="process_note">Process Note</option>
                  </select>
                  <select
                    value={opSeverity}
                    onChange={(e) =>
                      setOpSeverity(e.target.value as OperationalRecordItem['severity'])
                    }
                    className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="normal">Normal</option>
                    <option value="attention">Attention</option>
                    <option value="warning">Warning</option>
                  </select>
                  <input
                    type="text"
                    value={opObservedAt}
                    onChange={(e) => setOpObservedAt(e.target.value)}
                    placeholder="Observed timestamp"
                    className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={opMetricKey}
                    onChange={(e) => setOpMetricKey(e.target.value)}
                    placeholder="Metric name (e.g. bearingTempC)"
                    className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={opMetricVal}
                    onChange={(e) => setOpMetricVal(e.target.value)}
                    placeholder="Value (e.g. 74)"
                    className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    required
                    value={opSummary}
                    onChange={(e) => setOpSummary(e.target.value)}
                    placeholder="Field observation summary (symptoms, operating mode, manual gauge reading)"
                    className="md:col-span-9 px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="md:col-span-3 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
                  >
                    {submitting ? 'Logging...' : 'Save Log'}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {filteredOps.map((rec) => {
                  const asset = assetTagMap[rec.assetId];
                  return (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-[#101E3A] dark:text-white">
                            {asset?.assetTag || rec.assetId}
                          </span>
                          <span className="text-[#526477] dark:text-slate-400">
                            {rec.recordType.replace('_', ' ')}
                          </span>
                          <span className="font-mono tabular-nums text-[11px] text-[#526477] dark:text-slate-400">
                            {rec.observedAt}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                              rec.isSimulated
                                ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                : 'border-sky-300 bg-sky-50 text-[#1686C8] dark:border-sky-800 dark:bg-sky-950/40 dark:text-[#38BDF8]'
                            }`}
                          >
                            {rec.isSimulated ? 'Sample / Simulated' : 'Manual Field Entry'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-semibold uppercase ${
                              rec.severity === 'warning'
                                ? 'border-red-300 bg-red-50 text-red-700'
                                : rec.severity === 'attention'
                                ? 'border-amber-300 bg-amber-50 text-amber-800'
                                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {rec.severity}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-[#101E3A] dark:text-slate-200 leading-relaxed">
                        {rec.summary}
                      </p>
                      {Object.keys(rec.metrics || {}).length > 0 && (
                        <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[#526477] dark:text-slate-400">
                          {Object.entries(rec.metrics).map(([mk, mv]) => (
                            <span key={mk} className="font-mono tabular-nums">
                              {mk}: <strong className="text-[#101E3A] dark:text-white">{String(mv)}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Authorized Technical Documents Column */}
            <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#1686C8]" />
                  {isId ? 'Dokumen Teknis Terotorisasi' : 'Authorized Technical Documents'}
                </h2>
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  Filtered by server RBAC role ({ROLE_LABELS[activeRole]}). Restricted confidential items are never transmitted to external AI.
                </p>
              </div>

              {overview.blockedRestrictedDocCount > 0 && (
                <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <FileLock2 className="w-4 h-4 shrink-0" />
                  <span>
                    {overview.blockedRestrictedDocCount} document(s) withheld due to role access level.
                  </span>
                </div>
              )}

              <div className="space-y-3">
                {overview.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">
                        {doc.docType.toUpperCase()} · {doc.accessLevel}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                          doc.aiShareable && doc.accessLevel !== 'restricted_confidential'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300'
                        }`}
                      >
                        {doc.aiShareable && doc.accessLevel !== 'restricted_confidential'
                          ? 'AI Context Allowed'
                          : 'AI Transfer Blocked'}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                      {doc.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
