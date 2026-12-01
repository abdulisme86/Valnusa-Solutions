import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Building2,
  Calculator,
  Check,
  ClipboardList,
  Cpu,
  Download,
  Factory,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { type PalapaHealthStatus } from '../lib/enterpriseApi';
import { updateUserProfilePreferences, type UserProfilePreferences } from '../lib/firebase';
import {
  INDUSTRY_VERTICALS,
  PALAPA_PLATFORM_URL,
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AssessmentType,
  type AttachmentItem,
  type EngineeringAssessment,
  type EnterpriseActiveSelection,
  type EnterpriseOverviewPayload,
  type FormalReportRecord,
  type IndustrialAssetRecord,
  type InternalBrief,
  type LanguagePreference,
  type OrganizationRecord,
  type OutputFormat,
  type PalapaDomainId,
  type ServiceModuleId,
  type SiteLanguage,
  type UserRoleRecord,
  type WorkspaceSectionId,
} from '../types/vtba';
import { AdvisoryConsole } from './AdvisoryConsole';
import { EngineeringCalculators } from './EngineeringCalculators';
import {
  EnterpriseContextHeaderBar,
  EnterpriseModulesView,
} from './EnterpriseModulesView';
import { InternalWorkspace } from './InternalWorkspace';
import { ReportStudio } from './ReportStudio';
import { SavedCasesView } from './SavedCasesView';

interface SavedProjectRecord {
  id: string;
  name: string;
  industry: string;
  status: 'Active' | 'Feasibility Review' | 'Completed';
  notes: string;
  linkedSessionIds: string[];
  linkedAssessmentIds: string[];
  linkedReportIds: string[];
  updatedAtMs: number;
}

interface FieldChecklistTemplate {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
}

const ENGINEERING_CHECKLISTS: FieldChecklistTemplate[] = [
  {
    id: 'chk-pump-npsh',
    title: 'Centrifugal Pump NPSHa & Mechanical Seal Field Inspection Checklist',
    category: 'Rotating Equipment · Hydraulics',
    summary: 'Structured field parameters to measure before diagnosing cavitation or recurring seal wear.',
    content: [
      '# VALNUSA Engineering Field Checklist — Centrifugal Pump NPSHa & Seal Inspection',
      '',
      '## 1. Suction & Hydraulic Measurements (Verify on Site)',
      '- Suction vessel liquid level / static elevation relative to pump centerline (m)',
      '- Suction gauge pressure & vapor pressure of process fluid at operating temperature (kPa / bar)',
      '- Suction strainer differential pressure (clean vs. fouled)',
      '- Discharge pressure, total head vs. OEM pump curve BEP',
      '',
      '## 2. Mechanical Seal & Bearing Condition',
      '- API Flush Plan configuration (Plan 11, 21, 23, 32, 52/53A) & cooler outlet temp',
      '- Radial & axial shaft runout, soft-foot check, and laser alignment readings',
      '- Triaxial vibration RMS velocity (mm/s) & high-frequency bearing/cavitation spectrum',
    ].join('\n'),
  },
  {
    id: 'chk-valve-loop',
    title: 'Control Valve Cv Sizing & Loop Stability Audit Sheet',
    category: 'Automation & Flow Control',
    summary: 'Diagnostic data capture for hunting control loops, low-opening trim wear, and hysteresis.',
    content: [
      '# VALNUSA Engineering Field Checklist — Control Valve Cv & Loop Audit',
      '',
      '## 1. Process & Valve Operating Envelope',
      '- Normal / Minimum / Maximum flow rates & upstream/downstream pressures',
      '- Current valve stem travel (%) at min, normal, and max load (check if operating < 20%)',
      '- Trim characteristic (Equal Percentage vs. Linear) & rated Cv',
      '',
      '## 2. Actuator & Positioner Health',
      '- Instrument air supply pressure stability & smart positioner step-response hysteresis',
      '- Manual vs. Auto mode oscillation comparison (distinguish loop tuning from friction)',
    ].join('\n'),
  },
  {
    id: 'chk-iiot-pilot',
    title: 'IIoT & Condition Monitoring Pilot Readiness Gate Sheet',
    category: 'IIoT & Digitalization',
    summary: 'OT/IT boundary, asset criticality, and sensor bandwidth criteria prior to field deployment.',
    content: [
      '# VALNUSA Engineering Checklist — IIoT Pilot Readiness Gate',
      '',
      '## 1. Failure-Mode-to-Sensor Mapping',
      '- Target equipment list, shaft RPM, gear teeth/vane count, and bearing codes',
      '- Required Fmax bandwidth & sampling schedule (continuous vs. scheduled waveform)',
      '- Wireless / wired power envelope & hazardous area classification (Ex Zone)',
      '',
      '## 2. OT/IT Governance & Pilot Validation',
      '- Read-only gateway segmentation from PLC/DCS control loops',
      '- 60-day pilot KPI verification criteria before plant-wide scaling',
    ].join('\n'),
  },
];

interface ValnusaWorkspaceViewProps {
  siteLang: SiteLanguage;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleSiteLang: (lang: SiteLanguage) => void;
  activeSection: WorkspaceSectionId;
  onSelectSection: (section: WorkspaceSectionId) => void;
  isAuthenticated: boolean;
  uid: string | null;
  userEmail: string | null;
  userProfile: UserProfilePreferences | null;
  onProfileUpdated: (next: UserProfilePreferences) => void;
  accessTier: AccessTier;
  isAdmin: boolean;
  dataLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onReverifyTier: () => Promise<void>;
  // PALAPA (Mr. Palapa) console props
  activeDomainId: PalapaDomainId;
  onSelectDomain: (domainId: PalapaDomainId) => void;
  activeServiceId: ServiceModuleId;
  onSelectService: (serviceId: ServiceModuleId) => void;
  sessions: AdvisorySession[];
  activeSessionId: string | null;
  messages: AdvisoryMessage[];
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  outputFormat: OutputFormat;
  isStreaming: boolean;
  streamingText: string;
  errorBanner: string | null;
  calculationContext: { title: string; summary: string } | null;
  onClearCalculationContext: () => void;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => Promise<void>;
  onChangeMode: (mode: AdvisoryMode) => void;
  onChangeIndustry: (industry: string) => void;
  onChangeLanguage: (lang: LanguagePreference) => void;
  onChangeOutputFormat: (fmt: OutputFormat) => void;
  onSendMessage: (text: string, attachments: AttachmentItem[]) => Promise<void>;
  onStopStreaming: () => void;
  onDismissError: () => void;
  // Calculators, Saved Cases & Reports props
  initialCalculatorType?: AssessmentType;
  assessments: EngineeringAssessment[];
  savedReports: FormalReportRecord[];
  onSendToAdvisor: (title: string, summary: string, suggestedIndustry: string) => void;
  onSaveAssessment: (payload: {
    title: string;
    type: AssessmentType;
    industry: string;
    summaryMetric: string;
    inputs: Record<string, number | string>;
    outputs: Record<string, number | string>;
  }) => Promise<void>;
  onAnalyzeAssessment: (assess: EngineeringAssessment) => void;
  onDeleteAssessment: (assessmentId: string) => Promise<void>;
  onSaveReportRecord: (params: {
    reportNumber: string;
    title: string;
    reportType: string;
    industry: string;
    clientName: string;
    version: string;
    documentStatus: string;
    executiveSummary: string;
    deliveryStatus: 'pdf_ready' | 'emailed' | 'draft';
  }) => Promise<string | null>;
  onUpdateReportStatus: (
    reportId: string,
    status: 'pdf_ready' | 'emailed' | 'draft'
  ) => Promise<void>;
  onDeleteReportRecord: (reportId: string) => Promise<void>;
  onFollowUpInConsole: (reportNumber: string, title: string, executiveSummary: string) => void;
  onLaunchInternalAdvisory: (brief: InternalBrief) => void;
  getIdToken: () => Promise<string | null>;
  // Enterprise MVP Props
  organizations: OrganizationRecord[];
  memberships: UserRoleRecord[];
  enterpriseSelection: EnterpriseActiveSelection;
  enterpriseOverview: EnterpriseOverviewPayload | null;
  enterpriseLoading: boolean;
  enterpriseError: string | null;
  palapaHealth: PalapaHealthStatus | null;
  onSelectOrganization: (orgId: string) => void;
  onSelectPlant: (plantId: string | null) => void;
  onSelectAsset: (assetId: string | null) => void;
  onSeedDemoWorkspace: () => Promise<void>;
  onRefreshEnterpriseOverview: () => Promise<void>;
  onOpenMrPalapaPanel: (opts?: {
    organizationId?: string | null;
    plantId?: string | null;
    assetId?: string | null;
    contextTitle?: string;
    promptSeed?: string;
  }) => void;
  onSendAssetToCalculator: (asset: IndustrialAssetRecord, calcType: AssessmentType) => void;
}

export const ValnusaWorkspaceView: React.FC<ValnusaWorkspaceViewProps> = ({
  siteLang,
  darkMode,
  onToggleDarkMode,
  onToggleSiteLang,
  activeSection,
  onSelectSection,
  isAuthenticated,
  uid,
  userEmail,
  userProfile,
  onProfileUpdated,
  accessTier,
  isAdmin,
  dataLoading,
  onSignIn,
  onSignOut,
  onReverifyTier,
  activeDomainId,
  onSelectDomain,
  activeServiceId,
  onSelectService,
  sessions,
  activeSessionId,
  messages,
  mode,
  industry,
  language,
  outputFormat,
  isStreaming,
  streamingText,
  errorBanner,
  calculationContext,
  onClearCalculationContext,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onChangeMode,
  onChangeIndustry,
  onChangeLanguage,
  onChangeOutputFormat,
  onSendMessage,
  onStopStreaming,
  onDismissError,
  initialCalculatorType,
  assessments,
  savedReports,
  onSendToAdvisor,
  onSaveAssessment,
  onAnalyzeAssessment,
  onDeleteAssessment,
  onSaveReportRecord,
  onUpdateReportStatus,
  onDeleteReportRecord,
  onFollowUpInConsole,
  onLaunchInternalAdvisory,
  getIdToken,
  organizations,
  memberships,
  enterpriseSelection,
  enterpriseOverview,
  enterpriseLoading,
  enterpriseError,
  palapaHealth,
  onSelectOrganization,
  onSelectPlant,
  onSelectAsset,
  onSeedDemoWorkspace,
  onRefreshEnterpriseOverview,
  onOpenMrPalapaPanel,
  onSendAssetToCalculator,
}) => {
  const isId = siteLang === 'id';
  const storageKey = uid ? `valnusa_projects_${uid}` : null;

  const [projects, setProjects] = useState<SavedProjectRecord[]>([]);
  const [newProjName, setNewProjName] = useState('');
  const [newProjIndustry, setNewProjIndustry] = useState<string>(industry);
  const [newProjStatus, setNewProjStatus] =
    useState<SavedProjectRecord['status']>('Active');
  const [newProjNotes, setNewProjNotes] = useState('');

  // Profile form state
  const [profileName, setProfileName] = useState(userProfile?.displayName || '');
  const [profileIndustry, setProfileIndustry] = useState(
    userProfile?.defaultIndustry || industry
  );
  const [profileLang, setProfileLang] = useState<LanguagePreference>(
    userProfile?.preferredLanguage || language
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.displayName);
      setProfileIndustry(userProfile.defaultIndustry);
      setProfileLang(userProfile.preferredLanguage);
    }
  }, [userProfile]);

  useEffect(() => {
    if (!storageKey) {
      setProjects([]);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedProjectRecord[];
        setProjects(Array.isArray(parsed) ? parsed : []);
      } else {
        setProjects([]);
      }
    } catch {
      setProjects([]);
    }
  }, [storageKey]);

  const persistProjects = (next: SavedProjectRecord[]) => {
    setProjects(next);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    const item: SavedProjectRecord = {
      id: `proj_${Date.now()}`,
      name: newProjName.trim(),
      industry: newProjIndustry,
      status: newProjStatus,
      notes: newProjNotes.trim(),
      linkedSessionIds: activeSessionId ? [activeSessionId] : [],
      linkedAssessmentIds: [],
      linkedReportIds: [],
      updatedAtMs: Date.now(),
    };
    persistProjects([item, ...projects]);
    setNewProjName('');
    setNewProjNotes('');
  };

  const handleToggleProjectLink = (
    projId: string,
    kind: 'session' | 'assessment' | 'report',
    targetId: string
  ) => {
    persistProjects(
      projects.map((p) => {
        if (p.id !== projId) return p;
        const field =
          kind === 'session'
            ? 'linkedSessionIds'
            : kind === 'assessment'
            ? 'linkedAssessmentIds'
            : 'linkedReportIds';
        const exists = p[field].includes(targetId);
        return {
          ...p,
          [field]: exists ? p[field].filter((x) => x !== targetId) : [...p[field], targetId],
          updatedAtMs: Date.now(),
        };
      })
    );
  };

  const handleDownloadChecklist = (chk: FieldChecklistTemplate) => {
    const blob = new Blob([chk.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chk.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const nextPrefs: UserProfilePreferences = {
        displayName: profileName.trim() || 'Engineer',
        defaultIndustry: profileIndustry,
        preferredLanguage: profileLang,
      };
      await updateUserProfilePreferences(uid, nextPrefs);
      onProfileUpdated(nextPrefs);
      onChangeIndustry(nextPrefs.defaultIndustry);
      onChangeLanguage(nextPrefs.preferredLanguage);
      setProfileNotice(
        isId ? 'Preferensi profil berhasil disimpan.' : 'Profile preferences updated.'
      );
    } catch {
      setProfileNotice(
        isId ? 'Gagal menyimpan preferensi.' : 'Unable to save preferences. Try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const navModules: {
    id: WorkspaceSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = useMemo(() => {
    const list: {
      id: WorkspaceSectionId;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }[] = [
      { id: 'dashboard', label: isId ? 'Dashboard Enterprise' : 'Enterprise Dashboard', icon: LayoutDashboard },
      { id: 'organizations', label: isId ? 'Organisasi & Klien' : 'Organization / Customer', icon: Building2 },
      { id: 'plants', label: isId ? 'Pabrik & Fasilitas' : 'Plant / Facility', icon: Factory },
      { id: 'assets', label: isId ? 'Register Aset' : 'Asset Register', icon: Cpu },
      { id: 'operational-data', label: isId ? 'Data Operasional & Dok' : 'Operational Data & Docs', icon: ClipboardList },
      { id: 'consultations', label: isId ? 'Konsultasi PALAPA' : 'Mr. Palapa Console', icon: Sparkles },
      { id: 'history', label: isId ? 'Riwayat Percakapan' : 'Conversation History', icon: History },
      { id: 'projects', label: isId ? 'Proyek Tersimpan' : 'Saved Projects', icon: FolderKanban },
      { id: 'documents', label: isId ? 'Dokumen Rekayasa' : 'Engineering Checklists', icon: FileText },
      { id: 'reports', label: isId ? 'Laporan & Studio PDF' : 'Reports & Studio PDF', icon: FileText },
      { id: 'calculators', label: isId ? 'Kalkulator & ROI' : 'Engineering & ROI', icon: Calculator },
      { id: 'profile', label: isId ? 'Profil Pengguna' : 'User Profile', icon: UserIcon },
      { id: 'settings', label: isId ? 'Pengaturan Akun' : 'Account Settings', icon: Settings },
    ];
    if (accessTier === 'internal_verified') {
      list.push({
        id: 'internal',
        label: isId ? 'Dukungan Internal' : 'Internal Support',
        icon: ShieldCheck,
      });
    }
    return list;
  }, [isId, accessTier]);

  const currentModule =
    navModules.find((m) => m.id === activeSection) || navModules[0];

  if (!isAuthenticated) {
    return (
      <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19] px-4 sm:px-6 py-16">
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-8 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
            <FolderKanban className="w-4 h-4" />
            <span>VALNUSA WORKSPACE</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
            {isId
              ? 'Masuk ke Ruang Kerja Digital VALNUSA'
              : 'Sign In to VALNUSA Workspace'}
          </h1>
          <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
            {isId
              ? 'Akses dasbor terpadu untuk konsultasi Mr. Palapa (PALAPA), riwayat percakapan, proyek tersimpan, dokumen rekayasa, laporan PDF formal, dan kalkulator teknik & ROI.'
              : 'Access your unified engineering & advisory hub containing Mr. Palapa (PALAPA) consultations, conversation history, saved projects, engineering documents, formal PDF reports, and deterministic calculators.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
            >
              <UserIcon className="w-4 h-4" />
              {isId ? 'Masuk dengan Google' : 'Login with Google'}
            </button>
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 transition-colors"
            >
              <span>{isId ? 'Buka Platform PALAPA' : 'Open PALAPA Platform'}</span>
              <ArrowUpRight className="w-4 h-4 text-[#1686C8]" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-[#F6F9FC] dark:bg-[#070D19] min-h-[calc(100vh-4rem)] pb-16 xl:pb-0">
      {/* Desktop 240px Workspace Sidebar */}
      <aside className="hidden lg:flex w-[240px] shrink-0 flex-col bg-white dark:bg-slate-900 border-r border-[#DCE4EE] dark:border-slate-800">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
            VALNUSA WORKSPACE
          </div>
          <div className="mt-1 text-xs font-semibold text-[#101E3A] dark:text-white truncate">
            {userProfile?.displayName || userEmail || 'Authorized User'}
          </div>
          <div className="text-[11px] text-[#526477] dark:text-slate-400 truncate">
            {accessTier === 'internal_verified' ? 'Internal Verified' : 'Client Account'}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="VALNUSA Workspace Modules">
          {navModules.map((mod) => {
            const Icon = mod.icon;
            const active = activeSection === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectSection(mod.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-lg text-xs font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                    : 'text-[#526477] dark:text-slate-300 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 hover:text-[#101E3A] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb + Mobile Module Selector */}
        <div className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800 px-4 sm:px-6 py-3 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-[#526477] dark:text-slate-400">
              <span className="font-semibold text-[#101E3A] dark:text-white">
                VALNUSA Workspace
              </span>{' '}
              / <span className="text-[#1686C8] dark:text-[#38BDF8]">{currentModule.label}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8] transition-colors whitespace-nowrap"
              >
                <span>mr-palapa.ai.studio</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#1686C8]" />
              </a>
              <button
                type="button"
                onClick={() => onOpenMrPalapaPanel()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Mr. Palapa
              </button>
            </div>
          </div>

          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1">
            {navModules.map((mod) => {
              const active = activeSection === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectSection(mod.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                      : 'bg-[#F6F9FC] dark:bg-slate-800 text-[#526477] dark:text-slate-300'
                  }`}
                >
                  {mod.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Module Body */}
        {activeSection === 'dashboard' && (
          <div className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
            <EnterpriseContextHeaderBar
              siteLang={siteLang}
              organizations={organizations}
              selection={enterpriseSelection}
              overview={enterpriseOverview}
              palapaHealth={palapaHealth}
              loading={enterpriseLoading}
              onSelectOrganization={onSelectOrganization}
              onSelectPlant={onSelectPlant}
              onSeedDemo={onSeedDemoWorkspace}
              onRefresh={onRefreshEnterpriseOverview}
              onOpenMrPalapa={() =>
                onOpenMrPalapaPanel({
                  organizationId: enterpriseSelection.organizationId,
                  plantId: enterpriseSelection.plantId,
                  assetId: enterpriseSelection.assetId,
                  contextTitle: enterpriseOverview?.organization.name || 'Enterprise Dashboard',
                })
              }
            />

            <div className="bg-[#101E3A] text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  VALNUSA ENTERPRISE · PALAPA INTELLIGENCE
                </div>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
                  {enterpriseOverview
                    ? enterpriseOverview.organization.name
                    : `${isId ? 'Selamat datang,' : 'Welcome back,'} ${
                        userProfile?.displayName || userEmail
                      }`}
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                  {enterpriseOverview
                    ? `${enterpriseOverview.plants.length} plant(s) · ${
                        enterpriseOverview.assets.length
                      } registered assets · ${
                        enterpriseOverview.assets.filter((a) => a.conditionStatus !== 'normal')
                          .length
                      } attention items · Data includes Sample / Simulated MVP records.`
                    : isId
                    ? `Sektor default: ${industry}. Inisialisasi Demo Pabrik MVP di atas atau kelola konsultasi Mr. Palapa (PALAPA).`
                    : `Default vertical: ${industry}. Initialize the Sample Plant Demo above or launch Mr. Palapa (PALAPA) consultations.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors"
                >
                  <span>{isId ? 'Platform PALAPA' : 'PALAPA Platform'}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#38BDF8]" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onOpenMrPalapaPanel({
                      organizationId: enterpriseSelection.organizationId,
                      plantId: enterpriseSelection.plantId,
                      assetId: enterpriseSelection.assetId,
                      contextTitle:
                        enterpriseOverview?.organization.name || 'Mr. Palapa Advisory',
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#38BDF8] hover:text-[#101E3A] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  {isId ? 'Buka Panel Mr. Palapa' : 'Open Mr. Palapa Panel'}
                </button>
              </div>
            </div>

            {enterpriseOverview && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => onSelectSection('plants')}
                  className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
                >
                  <div className="text-xs text-[#526477] dark:text-slate-400">
                    {isId ? 'Pabrik / Fasilitas' : 'Authorized Plants'}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                    {enterpriseOverview.plants.length}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('assets')}
                  className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
                >
                  <div className="text-xs text-[#526477] dark:text-slate-400">
                    {isId ? 'Aset Terdaftar' : 'Asset Register'}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                    {enterpriseOverview.assets.length}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('operational-data')}
                  className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
                >
                  <div className="text-xs text-[#526477] dark:text-slate-400 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-amber-600" />
                    {isId ? 'Catatan Operasional (Sampel/Manual)' : 'Operational Logs (Sample/Manual)'}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                    {enterpriseOverview.operationalRecords.length}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('operational-data')}
                  className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
                >
                  <div className="text-xs text-[#526477] dark:text-slate-400">
                    {isId ? 'Dokumen Teknis Terotorisasi' : 'Authorized Technical Docs'}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                    {enterpriseOverview.documents.length}
                  </div>
                </button>
              </div>
            )}

            {/* Real Activity Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => onSelectSection('history')}
                className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
              >
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Konsultasi PALAPA' : 'PALAPA Consultations'}
                </div>
                <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                  {sessions.length}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('calculators')}
                className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
              >
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Kalkulasi Tersimpan' : 'Saved Calculations'}
                </div>
                <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                  {assessments.length}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('reports')}
                className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
              >
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Laporan PDF Formal' : 'Formal PDF Reports'}
                </div>
                <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                  {savedReports.length}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('projects')}
                className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors"
              >
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Proyek Tersimpan' : 'Saved Projects'}
                </div>
                <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101E3A] dark:text-white">
                  {projects.length}
                </div>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => onSelectSection('calculators')}
                className="text-left p-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#1686C8] transition-colors space-y-2"
              >
                <Calculator className="w-5 h-5 text-[#1686C8]" />
                <div className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Kalkulator Teknik & ROI' : 'Engineering & ROI Calculators'}
                </div>
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  {isId
                    ? '7 model deterministik: pompa, kompresor, control valve, PSV, heat exchanger, skid, dan CAPEX/ROI.'
                    : '7 deterministic calculators: pumps, compressors, valves, PSV, exchangers, skids, and ROI/TCO.'}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('reports')}
                className="text-left p-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#1686C8] transition-colors space-y-2"
              >
                <FileText className="w-5 h-5 text-[#1686C8]" />
                <div className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Studio Laporan PDF' : 'Formal PDF Report Studio'}
                </div>
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Susun laporan standar internasional berformat clean white dan kirim via email resmi.'
                    : 'Compose structured clean-white engineering & feasibility PDF reports with SMTP delivery.'}
                </p>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('projects')}
                className="text-left p-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#1686C8] transition-colors space-y-2"
              >
                <FolderKanban className="w-5 h-5 text-[#1686C8]" />
                <div className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Manajer Proyek Teknik' : 'Engineering Project Folder'}
                </div>
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Kelompokkan konsultasi, kalkulasi, dan laporan berdasarkan proyek pabrik Anda.'
                    : 'Organize related consultations, calculations, and PDF reports under plant project folders.'}
                </p>
              </button>
            </div>

            {/* Recent Consultations */}
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Aktivitas Konsultasi Terbaru' : 'Recent PALAPA Activity'}
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectSection('history')}
                  className="text-xs font-semibold text-[#1686C8] hover:underline"
                >
                  {isId ? 'Lihat Semua' : 'View All'}
                </button>
              </div>
              {sessions.length === 0 ? (
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Belum ada sesi tersimpan. Mulai konsultasi baru bersama Mr. Palapa (PALAPA).'
                    : 'No saved consultations yet. Start a new thread with Mr. Palapa (PALAPA).'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sessions.slice(0, 5).map((s) => (
                    <div
                      key={s.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#101E3A] dark:text-white truncate">
                          {s.title}
                        </div>
                        <div className="text-xs text-[#526477] dark:text-slate-400 truncate">
                          {s.industry} · {s.messageCount} msgs
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSession(s.id);
                          onSelectSection('consultations');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8] shrink-0"
                      >
                        {isId ? 'Buka' : 'Open'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {(activeSection === 'organizations' ||
          activeSection === 'plants' ||
          activeSection === 'assets' ||
          activeSection === 'operational-data') && (
          <EnterpriseModulesView
            siteLang={siteLang}
            activeSection={activeSection}
            onSelectSection={onSelectSection}
            organizations={organizations}
            memberships={memberships}
            selection={enterpriseSelection}
            overview={enterpriseOverview}
            palapaHealth={palapaHealth}
            loading={enterpriseLoading}
            errorMessage={enterpriseError}
            getIdToken={getIdToken}
            onSelectOrganization={onSelectOrganization}
            onSelectPlant={onSelectPlant}
            onSelectAsset={onSelectAsset}
            onSeedDemoWorkspace={onSeedDemoWorkspace}
            onRefreshOverview={onRefreshEnterpriseOverview}
            onAskMrPalapa={(opts) => onOpenMrPalapaPanel(opts)}
            onSendAssetToCalculator={onSendAssetToCalculator}
          />
        )}

        {activeSection === 'consultations' && (
          <AdvisoryConsole
            embeddedInWorkspace
            siteLang={siteLang}
            activeDomainId={activeDomainId}
            onSelectDomain={onSelectDomain}
            activeServiceId={activeServiceId}
            onSelectService={onSelectService}
            onOpenCalculators={() => onSelectSection('calculators')}
            sessions={sessions}
            activeSessionId={activeSessionId}
            messages={messages}
            mode={mode}
            industry={industry}
            language={language}
            outputFormat={outputFormat}
            accessTier={accessTier}
            isAuthenticated={isAuthenticated}
            isStreaming={isStreaming}
            streamingText={streamingText}
            errorBanner={errorBanner}
            calculationContext={calculationContext}
            onClearCalculationContext={onClearCalculationContext}
            onSelectSession={onSelectSession}
            onNewSession={onNewSession}
            onDeleteSession={onDeleteSession}
            onChangeMode={onChangeMode}
            onChangeIndustry={onChangeIndustry}
            onChangeLanguage={onChangeLanguage}
            onChangeOutputFormat={onChangeOutputFormat}
            onSendMessage={onSendMessage}
            onStopStreaming={onStopStreaming}
            onDismissError={onDismissError}
            onCreateReport={() => onSelectSection('reports')}
            enterpriseBanner={
              enterpriseOverview
                ? {
                    orgName: enterpriseOverview.organization.name,
                    role: enterpriseOverview.membership.role,
                    plantName: enterpriseOverview.plants.find(
                      (p) => p.id === enterpriseSelection.plantId
                    )?.name,
                    assetTag: enterpriseOverview.assets.find(
                      (a) => a.id === enterpriseSelection.assetId
                    )?.assetTag,
                    assetName: enterpriseOverview.assets.find(
                      (a) => a.id === enterpriseSelection.assetId
                    )?.name,
                  }
                : null
            }
            onOpenEnterpriseAssets={() => onSelectSection('assets')}
          />
        )}

        {activeSection === 'history' && (
          <SavedCasesView
            isAuthenticated={isAuthenticated}
            isLoading={dataLoading}
            sessions={sessions}
            assessments={assessments}
            onSignIn={onSignIn}
            onOpenSession={(id) => {
              onSelectSession(id);
              onSelectSection('consultations');
            }}
            onDeleteSession={onDeleteSession}
            onAnalyzeAssessment={(assess) => {
              onAnalyzeAssessment(assess);
              onSelectSection('consultations');
            }}
            onDeleteAssessment={onDeleteAssessment}
            onStartNewConsultation={() => {
              onNewSession();
              onSelectSection('consultations');
            }}
          />
        )}

        {activeSection === 'projects' && (
          <div className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div>
                <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Proyek Teknik Tersimpan' : 'Saved Engineering Projects'}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Kelompokkan sesi PALAPA, hasil kalkulasi, dan laporan PDF ke dalam folder proyek pabrik.'
                    : 'Group PALAPA sessions, calculator worksheets, and formal PDF reports under dedicated plant project workspaces.'}
                </p>
              </div>

              <form onSubmit={handleCreateProject} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder={isId ? 'Nama proyek (mis. Retrofit Cooling Pump)' : 'Project title (e.g., Cooling Pump Retrofit)'}
                  className="md:col-span-5 px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                />
                <select
                  value={newProjIndustry}
                  onChange={(e) => setNewProjIndustry(e.target.value)}
                  className="md:col-span-3 px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                >
                  {INDUSTRY_VERTICALS.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
                <select
                  value={newProjStatus}
                  onChange={(e) => setNewProjStatus(e.target.value as SavedProjectRecord['status'])}
                  className="md:col-span-2 px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Feasibility Review">Feasibility Review</option>
                  <option value="Completed">Completed</option>
                </select>
                <button
                  type="submit"
                  className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isId ? 'Buat' : 'Create'}
                </button>
                <input
                  type="text"
                  value={newProjNotes}
                  onChange={(e) => setNewProjNotes(e.target.value)}
                  placeholder={isId ? 'Catatan lingkup atau target KPI proyek (opsional)' : 'Optional project scope notes or KPI target'}
                  className="md:col-span-12 px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                />
              </form>
            </div>

            {projects.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-8 text-center text-sm text-[#526477] dark:text-slate-400">
                {isId
                  ? 'Belum ada proyek dibuat. Gunakan formulir di atas untuk membuat folder proyek baru.'
                  : 'No projects created yet. Create your first project workspace above.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-mono text-[#1686C8] dark:text-[#38BDF8]">
                          {proj.industry} · {proj.status}
                        </div>
                        <h2 className="mt-1 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                          {proj.name}
                        </h2>
                        {proj.notes && (
                          <p className="mt-1 text-xs text-[#526477] dark:text-slate-400">
                            {proj.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSendToAdvisor(
                              `Project: ${proj.name}`,
                              `Project Scope: ${proj.name} (${proj.industry} / ${proj.status}).\nNotes: ${proj.notes || 'None'}`,
                              proj.industry
                            );
                            onSelectSection('consultations');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC]"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Mr. Palapa
                        </button>
                        <button
                          type="button"
                          onClick={() => persistProjects(projects.filter((p) => p.id !== proj.id))}
                          className="p-2 text-slate-400 hover:text-red-600"
                          aria-label={`Delete ${proj.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-slate-200 mb-1.5">
                          {isId ? 'Tautkan Konsultasi' : 'Link Consultations'} ({proj.linkedSessionIds.length})
                        </div>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {sessions.slice(0, 6).map((s) => (
                            <label key={s.id} className="flex items-center gap-2 cursor-pointer text-[#526477] dark:text-slate-400">
                              <input
                                type="checkbox"
                                checked={proj.linkedSessionIds.includes(s.id)}
                                onChange={() => handleToggleProjectLink(proj.id, 'session', s.id)}
                                className="rounded border-slate-300 text-[#1686C8]"
                              />
                              <span className="truncate">{s.title}</span>
                            </label>
                          ))}
                          {sessions.length === 0 && <span className="text-slate-400">No consultations</span>}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-slate-200 mb-1.5">
                          {isId ? 'Tautkan Kalkulasi' : 'Link Calculations'} ({proj.linkedAssessmentIds.length})
                        </div>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {assessments.slice(0, 6).map((a) => (
                            <label key={a.id} className="flex items-center gap-2 cursor-pointer text-[#526477] dark:text-slate-400">
                              <input
                                type="checkbox"
                                checked={proj.linkedAssessmentIds.includes(a.id)}
                                onChange={() => handleToggleProjectLink(proj.id, 'assessment', a.id)}
                                className="rounded border-slate-300 text-[#1686C8]"
                              />
                              <span className="truncate">{a.title}</span>
                            </label>
                          ))}
                          {assessments.length === 0 && <span className="text-slate-400">No calculations</span>}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-slate-200 mb-1.5">
                          {isId ? 'Tautkan Laporan PDF' : 'Link PDF Reports'} ({proj.linkedReportIds.length})
                        </div>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {savedReports.slice(0, 6).map((r) => (
                            <label key={r.id} className="flex items-center gap-2 cursor-pointer text-[#526477] dark:text-slate-400">
                              <input
                                type="checkbox"
                                checked={proj.linkedReportIds.includes(r.id)}
                                onChange={() => handleToggleProjectLink(proj.id, 'report', r.id)}
                                className="rounded border-slate-300 text-[#1686C8]"
                              />
                              <span className="truncate">{r.reportNumber}</span>
                            </label>
                          ))}
                          {savedReports.length === 0 && <span className="text-slate-400">No PDF reports</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'documents' && (
          <div className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Dokumen & Checklist Rekayasa' : 'Engineering Documents & Field Checklists'}
              </h1>
              <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                {isId
                  ? 'Unduh template inspeksi teknik lapangan dan akses laporan formal tersimpan Anda.'
                  : 'Download field engineering inspection templates and manage your generated formal advisory documents.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {ENGINEERING_CHECKLISTS.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-4 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                        {chk.category}
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {chk.title}
                      </div>
                      <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-400">
                        {chk.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadChecklist(chk)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
                    >
                      <Download className="w-3.5 h-3.5 text-[#1686C8]" />
                      {isId ? 'Unduh Checklist (.md)' : 'Download Checklist (.md)'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Arsip Laporan Resmi' : 'Saved Formal Reports Archive'} ({savedReports.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectSection('reports')}
                  className="text-xs font-semibold text-[#1686C8] hover:underline"
                >
                  {isId ? 'Buka Studio Laporan PDF' : 'Open PDF Report Studio'}
                </button>
              </div>
              {savedReports.length === 0 ? (
                <p className="text-xs text-[#526477] dark:text-slate-400">
                  {isId
                    ? 'Belum ada laporan formal yang disimpan.'
                    : 'No saved formal reports yet. Generate one in Reports & Assessments.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {savedReports.map((rpt) => (
                    <div key={rpt.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-mono text-[#1686C8]">
                          {rpt.reportNumber} · v{rpt.version} · {rpt.reportType}
                        </div>
                        <div className="text-sm font-semibold text-[#101E3A] dark:text-white truncate">
                          {rpt.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectSection('reports')}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 hover:border-[#1686C8]"
                      >
                        {isId ? 'Kelola di Studio PDF' : 'Open in Studio'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === 'reports' && (
          <ReportStudio
            isAuthenticated={isAuthenticated}
            uid={uid}
            userEmail={userEmail}
            sessions={sessions}
            activeSessionId={activeSessionId}
            activeMessages={messages}
            defaultIndustry={industry}
            defaultLanguage={language}
            calculationContext={calculationContext}
            savedReports={savedReports}
            onSaveReportRecord={onSaveReportRecord}
            onUpdateReportStatus={onUpdateReportStatus}
            onDeleteReportRecord={onDeleteReportRecord}
            onFollowUpInConsole={(num, title, sum) => {
              onFollowUpInConsole(num, title, sum);
              onSelectSection('consultations');
            }}
            getIdToken={getIdToken}
            enterpriseSelection={enterpriseSelection}
          />
        )}

        {activeSection === 'calculators' && (
          <EngineeringCalculators
            industry={industry}
            isAuthenticated={isAuthenticated}
            initialCalculatorType={initialCalculatorType}
            onSendToAdvisor={(title, summary, ind) => {
              onSendToAdvisor(title, summary, ind);
              onSelectSection('consultations');
            }}
            onSaveAssessment={onSaveAssessment}
          />
        )}

        {(activeSection === 'profile' || activeSection === 'settings') && (
          <div className="p-4 sm:p-8 max-w-3xl w-full mx-auto space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-5"
            >
              <div>
                <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
                  {activeSection === 'profile'
                    ? isId
                      ? 'Profil Pengguna'
                      : 'User Profile'
                    : isId
                    ? 'Pengaturan Akun & Preferensi'
                    : 'Account Settings & Preferences'}
                </h1>
                <p className="mt-1 text-xs text-[#526477] dark:text-slate-400">
                  {userEmail} ·{' '}
                  {accessTier === 'internal_verified'
                    ? 'Internal Verified Tier'
                    : 'Standard Client Tier'}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-slate-300 mb-1.5">
                    {isId ? 'Nama Tampilan' : 'Display Name'}
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-slate-300 mb-1.5">
                    {isId ? 'Sektor Industri Default' : 'Default Industry Vertical'}
                  </label>
                  <select
                    value={profileIndustry}
                    onChange={(e) => setProfileIndustry(e.target.value)}
                    className="w-full px-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                  >
                    {INDUSTRY_VERTICALS.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#526477] dark:text-slate-300 mb-1.5">
                    {isId ? 'Bahasa Default PALAPA' : 'Preferred PALAPA Language'}
                  </label>
                  <select
                    value={profileLang}
                    onChange={(e) => setProfileLang(e.target.value as LanguagePreference)}
                    className="w-full px-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white"
                  >
                    <option value="auto">Auto</option>
                    <option value="en">English</option>
                    <option value="id">Indonesian</option>
                  </select>
                </div>
              </div>

              {profileNotice && (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1686C8] dark:text-[#38BDF8]">
                  <Check className="w-4 h-4" />
                  <span>{profileNotice}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-60 transition-colors"
                >
                  {savingProfile
                    ? isId
                      ? 'Menyimpan...'
                      : 'Saving...'
                    : isId
                    ? 'Simpan Preferensi'
                    : 'Save Preferences'}
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  {isId ? 'Keluar Akun' : 'Sign Out'}
                </button>
              </div>
            </form>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Tampilan Antarmuka' : 'Interface Display'}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
                >
                  {darkMode
                    ? isId
                      ? 'Ubah ke Mode Terang'
                      : 'Switch to Light Mode'
                    : isId
                    ? 'Ubah ke Mode Gelap'
                    : 'Switch to Dark Mode'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSiteLang(siteLang === 'en' ? 'id' : 'en')}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
                >
                  {siteLang === 'en' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'internal' && accessTier === 'internal_verified' && (
          <InternalWorkspace
            isAuthenticated={isAuthenticated}
            uid={uid}
            userEmail={userEmail}
            accessTier={accessTier}
            isAdmin={isAdmin}
            onSignIn={onSignIn}
            onReverifyTier={onReverifyTier}
            onLaunchInternalAdvisory={(brief) => {
              onLaunchInternalAdvisory(brief);
              onSelectSection('consultations');
            }}
          />
        )}
      </div>
    </div>
  );
};
