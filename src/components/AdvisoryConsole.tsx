import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Menu,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADVISORY_MODES,
  INDUSTRY_VERTICALS,
  PALAPA_PLATFORM_URL,
  SERVICE_MODULES,
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AttachmentItem,
  type LanguagePreference,
  type OutputFormat,
  type PalapaDomainId,
  type ServiceModuleId,
  type SiteLanguage,
} from '../types/vtba';
import { PALAPA_DOMAINS, PALAPA_MEDIA, SERVICE_BANNER_MEDIA } from '../data/valnusaContent';

interface AdvisoryConsoleProps {
  siteLang?: SiteLanguage;
  activeDomainId?: PalapaDomainId;
  onSelectDomain?: (domainId: PalapaDomainId) => void;
  activeServiceId: ServiceModuleId;
  onSelectService: (serviceId: ServiceModuleId) => void;
  onBackHome?: () => void;
  onOpenCalculators?: () => void;
  onOpenWorkspace?: () => void;
  embeddedInWorkspace?: boolean;
  sessions: AdvisorySession[];
  activeSessionId: string | null;
  messages: AdvisoryMessage[];
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  outputFormat: OutputFormat;
  accessTier: AccessTier;
  isAuthenticated: boolean;
  isStreaming: boolean;
  streamingText: string;
  errorBanner: string | null;
  calculationContext: { title: string; summary: string } | null;
  onClearCalculationContext: () => void;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => void;
  onChangeMode: (mode: AdvisoryMode) => void;
  onChangeIndustry: (industry: string) => void;
  onChangeLanguage: (lang: LanguagePreference) => void;
  onChangeOutputFormat: (fmt: OutputFormat) => void;
  onSendMessage: (text: string, attachments: AttachmentItem[]) => Promise<void>;
  onStopStreaming: () => void;
  onDismissError: () => void;
  onCreateReport?: () => void;
  enterpriseBanner?: {
    orgName: string;
    role: string;
    plantName?: string;
    assetTag?: string;
    assetName?: string;
  } | null;
  onOpenEnterpriseAssets?: () => void;
}

export const AdvisoryConsole: React.FC<AdvisoryConsoleProps> = ({
  siteLang = 'en',
  activeDomainId,
  onSelectDomain,
  activeServiceId,
  onSelectService,
  onBackHome,
  onOpenCalculators,
  onOpenWorkspace,
  embeddedInWorkspace = false,
  sessions,
  activeSessionId,
  messages,
  mode,
  industry,
  language,
  outputFormat,
  accessTier,
  isAuthenticated,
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
  onCreateReport,
  enterpriseBanner,
  onOpenEnterpriseAssets,
}) => {
  const isId = siteLang === 'id';
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [failedBannerIds, setFailedBannerIds] = useState<Record<string, boolean>>({});
  const [palapaHeroFailed, setPalapaHeroFailed] = useState(false);
  const [inspectImgFailed, setInspectImgFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeService =
    SERVICE_MODULES.find((s) => s.id === activeServiceId) || SERVICE_MODULES[0];

  const resolvedDomain =
    PALAPA_DOMAINS.find((d) => d.id === activeDomainId) ||
    PALAPA_DOMAINS.find((d) => d.mappedService === activeService.id) ||
    PALAPA_DOMAINS[0];

  const activeBannerMedia = SERVICE_BANNER_MEDIA[activeService.id];
  const isBannerFailed = Boolean(failedBannerIds[activeService.id]);

  const handleChooseDomain = (domainId: PalapaDomainId) => {
    const dom = PALAPA_DOMAINS.find((d) => d.id === domainId);
    if (!dom) return;
    onSelectDomain?.(domainId);
    onSelectService(dom.mappedService);
    onChangeMode(dom.defaultMode);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 3 - attachments.length);
    const selected = files.slice(0, remainingSlots);

    const processed: AttachmentItem[] = [];
    for (const file of selected) {
      if (file.size > 8 * 1024 * 1024) {
        setUploadError('Unable to upload your file. Maximum file size is 8 MB per attachment.');
        continue;
      }
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('File read failed'));
          reader.readAsDataURL(file);
        });
        const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
        const mimeType = file.type || (file.name.endsWith('.csv') ? 'text/csv' : 'text/plain');
        processed.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType,
          sizeBytes: file.size,
          data: base64,
          previewUrl: mimeType.startsWith('image/') ? dataUrl : undefined,
        });
      } catch {
        setUploadError('Unable to upload your file. Please try again.');
      }
    }

    setAttachments((prev) => [...prev, ...processed].slice(0, 3));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming) return;
    if (!input.trim() && attachments.length === 0) return;
    const textToSend = input.trim();
    const filesToSend = [...attachments];
    setInput('');
    setAttachments([]);
    await onSendMessage(textToSend, filesToSend);
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadMarkdown = (content: string, index: number) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `palapa-advisory-report-${index + 1}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const activeModeMeta = ADVISORY_MODES.find((m) => m.id === mode) || ADVISORY_MODES[0];

  return (
    <div
      className={`flex flex-1 ${
        embeddedInWorkspace ? 'min-h-[680px]' : 'min-h-[calc(100vh-4rem)]'
      } bg-[#F6F9FC] dark:bg-[#070D19]`}
    >
      {/* Mobile Sidebar Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Control & History Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-40 w-[276px] shrink-0 bg-white dark:bg-slate-900 border-r border-[#DCE4EE] dark:border-slate-800 flex flex-col transition-transform duration-150 lg:static lg:translate-x-0`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PALAPA</span>
              </div>
              <div className="text-xs font-semibold text-[#101E3A] dark:text-white">
                Mr. Palapa Intelligence
              </div>
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                <span>mr-palapa.ai.studio</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onNewSession();
              setSidebarOpen(false);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] text-sm font-medium rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] dark:bg-[#1686C8] dark:hover:bg-[#1272AC] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {isId ? 'Konsultasi Baru' : 'New Consultation'}
          </button>
        </div>

        {/* Advisory Parameters */}
        <div className="p-4 space-y-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {isId ? 'Mode Operasi PALAPA' : 'PALAPA Operating Mode'}
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {ADVISORY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    mode === m.id
                      ? 'bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-slate-200'
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {activeModeMeta.description}
            </p>
          </div>

          <div>
            <label
              htmlFor="industry-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              {isId ? 'Sektor Industri' : 'Industry Vertical'}
            </label>
            <select
              id="industry-select"
              value={industry}
              onChange={(e) => onChangeIndustry(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
            >
              {INDUSTRY_VERTICALS.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {isId ? 'Bahasa Respons' : 'Response Language'}
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {[
                { id: 'auto' as const, label: 'Auto' },
                { id: 'id' as const, label: 'Indonesian' },
                { id: 'en' as const, label: 'English' },
              ].map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onChangeLanguage(lang.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    language === lang.id
                      ? 'bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-slate-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {isId ? 'Format Output' : 'Output Format'}
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {[
                { id: 'standard' as const, label: 'Standard Report' },
                { id: 'whatsapp' as const, label: 'WhatsApp / Mobile' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onChangeOutputFormat(fmt.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    outputFormat === fmt.id
                      ? 'bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-slate-200'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Consultation History */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="px-2 pb-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{isId ? 'Riwayat Konsultasi' : 'Consultations'}</span>
            <span className="font-mono tabular-nums">{sessions.length}</span>
          </div>

          {sessions.length === 0 ? (
            <div className="px-2 py-6 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isAuthenticated
                ? isId
                  ? 'Mulai konsultasi dengan Mr. Palapa (PALAPA) untuk menyimpan riwayat analisis Anda.'
                  : 'Start a consultation with Mr. Palapa (PALAPA) to persist advisory history across sessions.'
                : isId
                ? 'Masuk dengan Google untuk menyimpan riwayat konsultasi lintas perangkat.'
                : 'Sign in with Google to persist advisory sessions across devices.'}
            </div>
          ) : (
            <div className="space-y-1">
              {sessions.map((sess) => {
                const isActive = sess.id === activeSessionId;
                return (
                  <div
                    key={sess.id}
                    className={`group flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-800 text-[#101E3A] dark:text-slate-100'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSession(sess.id);
                        setSidebarOpen(false);
                      }}
                      className="flex-1 min-w-0 text-left"
                    >
                      <div className="text-xs font-medium truncate">{sess.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {sess.industry} · {sess.messageCount} msgs
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(sess.id)}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-opacity"
                      aria-label={`Delete ${sess.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>

      {/* Main PALAPA Intelligence Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Domain Switcher & Context Toolbar */}
        <div className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="px-4 sm:px-6 pt-2.5 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
            {onBackHome && !embeddedInWorkspace && (
              <button
                type="button"
                onClick={onBackHome}
                className="px-2.5 py-1.5 text-xs font-medium text-[#526477] dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                Home /
              </button>
            )}
            {PALAPA_DOMAINS.map((dom) => {
              const active = dom.id === resolvedDomain.id;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => handleChooseDomain(dom.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                      : 'text-[#526477] dark:text-slate-400 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 hover:text-[#101E3A] dark:hover:text-white'
                  }`}
                >
                  {dom.code} · {dom.shortTitle[siteLang]}
                </button>
              );
            })}
          </div>

          <div className="px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#526477] dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-slate-100 lg:hidden"
                aria-label="Open PALAPA consultation settings"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#526477] dark:text-slate-400 min-w-0">
                <span className="font-semibold text-[#101E3A] dark:text-slate-100 truncate">
                  PALAPA · Mr. Palapa · {resolvedDomain.title[siteLang]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activeModeMeta.shortLabel}</span>
                {accessTier === 'internal_verified' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1686C8] dark:text-[#38BDF8] font-medium">
                      Internal Authorized
                    </span>
                  </>
                )}
                {enterpriseBanner && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onOpenEnterpriseAssets}
                      className="text-emerald-700 dark:text-emerald-300 font-semibold hover:underline truncate max-w-[260px]"
                      title="Manage enterprise organization, plant, and asset scope"
                    >
                      {enterpriseBanner.orgName}
                      {enterpriseBanner.assetTag ? ` / ${enterpriseBanner.assetTag}` : ''}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#1686C8]/30 bg-[#EBF7FD] dark:bg-sky-950/40 text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{isId ? 'Buka Platform PALAPA' : 'Open PALAPA'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              {onOpenWorkspace && !embeddedInWorkspace && (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-[#1686C8]" />
                  VALNUSA Workspace
                </button>
              )}
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onNewSession}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {isId ? 'Bersihkan' : 'Clear Thread'}
                </button>
              )}
              {messages.length > 0 && !isStreaming && onCreateReport && (
                <button
                  type="button"
                  onClick={onCreateReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {isId ? 'Buat Laporan PDF' : 'Create Report'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Advisory Thread or PALAPA Welcome Workspace */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-20 xl:pb-6">
          <div className="max-w-4xl mx-auto">
            {messages.length === 0 && !isStreaming ? (
              <div className="space-y-6">
                {/* PALAPA Welcome Card */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>PALAPA · MR. PALAPA</span>
                      </div>
                      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101E3A] dark:text-slate-100 text-balance">
                        {isId
                          ? 'Apa yang ingin Anda analisis hari ini?'
                          : 'What would you like to explore today?'}
                      </h1>
                      <p className="mt-2.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed max-w-xl">
                        {resolvedDomain.description[siteLang]} {activeService.workspaceWelcome}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#526477] dark:text-slate-400">
                        {activeService.scope.slice(0, 4).map((scItem) => (
                          <span key={scItem} className="inline-flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
                            {scItem}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-[#526477] dark:text-slate-400">
                      <a
                        href={PALAPA_PLATFORM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8] dark:hover:text-[#38BDF8] transition-colors"
                      >
                        <span>
                          {isId
                            ? 'PALAPA Platform · mr-palapa.ai.studio'
                            : 'PALAPA Platform · mr-palapa.ai.studio'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#1686C8]" />
                      </a>
                      {onOpenCalculators && (
                        <button
                          type="button"
                          onClick={onOpenCalculators}
                          className="font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                        >
                          {isId
                            ? 'Buka Kalkulator Teknik & ROI'
                            : 'Open Engineering & ROI Calculators'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-5 relative min-h-[190px] bg-[#101E3A]">
                    {!palapaHeroFailed && !isBannerFailed ? (
                      <img
                        key={resolvedDomain.id}
                        src={resolvedDomain.id === 'technology' || resolvedDomain.id === 'research' ? PALAPA_MEDIA.src : activeBannerMedia.src}
                        alt={PALAPA_MEDIA.alt}
                        referrerPolicy="no-referrer"
                        onError={() => {
                          setPalapaHeroFailed(true);
                          setFailedBannerIds((prev) => ({ ...prev, [activeService.id]: true }));
                        }}
                        className="w-full h-full object-cover opacity-90"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-xs text-sky-100">
                        <Sparkles className="w-6 h-6 text-[#38BDF8] mb-2" />
                        <span>PALAPA · {resolvedDomain.title[siteLang]}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Multimodal Inspection Strip */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="md:col-span-4 relative min-h-[150px] bg-slate-100 dark:bg-slate-800">
                    {!inspectImgFailed ? (
                      <img
                        src="/src/assets/images/valnusa_telemetry_inspection_1795835884166.jpg"
                        alt="Precision pressure gauges and smart IIoT vibration sensor mounted on electric motor housing"
                        referrerPolicy="no-referrer"
                        onError={() => setInspectImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-xs text-slate-500">
                        Multimodal Field Inspection
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-center">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-slate-100">
                      {isId
                        ? 'Inspeksi Foto Peralatan, P&ID & Datasheet'
                        : 'Equipment Photo, P&ID & Datasheet Review'}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-400 leading-relaxed">
                      {isId
                        ? 'Lampirkan kurva pompa, potongan P&ID, foto nameplate, spektrum vibrasi, atau datasheet PDF. Mr. Palapa memisahkan pengamatan terverifikasi dari asumsi dan mencatat parameter yang belum tersedia secara transparan.'
                        : 'Attach pump curves, P&ID excerpts, nameplate photos, vibration spectra, or PDF datasheets directly below. Mr. Palapa separates verified observations from assumptions and identifies missing parameters transparently.'}
                    </p>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:bg-[#F6F9FC] dark:hover:bg-slate-800 transition-colors"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-[#1686C8]" />
                        {isId ? 'Lampirkan Foto atau Datasheet' : 'Attach Photo or Datasheet'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Contextual PALAPA Starters for Active Domain */}
                <div>
                  <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-slate-100 mb-3">
                    {resolvedDomain.title[siteLang]} —{' '}
                    {isId ? 'Contoh Kasus Konsultasi' : 'Consultation Starters'}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {resolvedDomain.samplePrompts.map((sc) => (
                      <button
                        key={sc.title.en}
                        type="button"
                        onClick={() => {
                          onChangeMode(resolvedDomain.defaultMode);
                          onChangeIndustry(sc.industry);
                          setInput(sc.prompt);
                        }}
                        className="text-left p-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors min-h-[44px]"
                      >
                        <div className="text-xs text-[#1686C8] dark:text-[#38BDF8] font-medium">
                          {resolvedDomain.shortTitle[siteLang]} · {sc.industry}
                        </div>
                        <div className="mt-1 font-display text-sm font-bold text-[#101E3A] dark:text-slate-100">
                          {sc.title[siteLang]}
                        </div>
                        <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {sc.prompt}
                        </p>
                      </button>
                    ))}
                    {activeService.starterPrompts
                      .filter(
                        (sp) =>
                          !resolvedDomain.samplePrompts.some(
                            (dp) => dp.prompt.slice(0, 35) === sp.prompt.slice(0, 35)
                          )
                      )
                      .slice(0, 2)
                      .map((sc) => (
                        <button
                          key={sc.title}
                          type="button"
                          onClick={() => {
                            onChangeMode(activeService.defaultMode);
                            onChangeIndustry(sc.industry);
                            setInput(sc.prompt);
                          }}
                          className="text-left p-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors min-h-[44px]"
                        >
                          <div className="text-xs text-[#1686C8] dark:text-[#38BDF8] font-medium">
                            {sc.meta} · {sc.industry}
                          </div>
                          <div className="mt-1 font-display text-sm font-bold text-[#101E3A] dark:text-slate-100">
                            {sc.title}
                          </div>
                          <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {sc.prompt}
                          </p>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg, idx) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-5 ${
                      msg.role === 'user'
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#101E3A] dark:text-slate-100">
                          {msg.role === 'user'
                            ? isId
                              ? 'Pertanyaan Klien / Engineer'
                              : 'Client / Engineer Inquiry'
                            : 'PALAPA · Mr. Palapa Intelligence'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ADVISORY_MODES.find((m) => m.id === msg.mode)?.shortLabel || 'Integrated'}
                        </span>
                        {msg.attachmentName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[200px]">{msg.attachmentName}</span>
                          </>
                        )}
                      </div>

                      {msg.role === 'advisor' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#1686C8]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadMarkdown(msg.content, idx)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Export
                          </button>
                        </div>
                      )}
                    </div>

                    {msg.role === 'user' ? (
                      <div className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="valnusa-prose text-slate-800 dark:text-slate-200">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                ))}

                {isStreaming && (
                  <div className="rounded-xl border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-semibold text-[#101E3A] dark:text-slate-100">
                        PALAPA · Mr. Palapa Intelligence ·{' '}
                        {isId ? 'Menyusun Analisis' : 'Generating Analysis'}
                      </span>
                      <button
                        type="button"
                        onClick={onStopStreaming}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        Stop
                      </button>
                    </div>
                    {streamingText ? (
                      <div className="valnusa-prose text-slate-800 dark:text-slate-200">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {isId
                          ? 'Mengevaluasi parameter teknik, standar referensi, dan dampak bisnis...'
                          : 'Evaluating engineering parameters, standards, and business impact...'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Input Composer Dock */}
        <div className="border-t border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-8 py-4">
          <div className="max-w-4xl mx-auto space-y-3">
            {(errorBanner || uploadError) && (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                <span>{uploadError || errorBanner}</span>
                <button
                  type="button"
                  onClick={() => {
                    setUploadError(null);
                    onDismissError();
                  }}
                  className="p-1 hover:text-red-900 dark:hover:text-red-100"
                  aria-label="Dismiss error"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {calculationContext && (
              <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                <span className="truncate">
                  {isId ? 'Konteks Terlampir:' : 'Attached Context:'}{' '}
                  <strong className="font-semibold">{calculationContext.title}</strong>
                </span>
                <button
                  type="button"
                  onClick={onClearCalculationContext}
                  className="text-slate-500 hover:text-[#101E3A] dark:hover:text-slate-100 shrink-0"
                >
                  Clear
                </button>
              </div>
            )}

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
                  >
                    {att.previewUrl ? (
                      <ImageIcon className="w-3.5 h-3.5 text-[#1686C8] dark:text-[#38BDF8] shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-[#1686C8] dark:text-[#38BDF8] shrink-0" />
                    )}
                    <span className="truncate max-w-[180px]">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-slate-400 hover:text-[#101E3A] dark:hover:text-slate-100"
                      aria-label={`Remove ${att.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-end gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf,.txt,.csv"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={attachments.length >= 3 || isStreaming}
                className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shrink-0"
                title="Attach equipment photo, PDF datasheet, or CSV log (max 3 files)"
                aria-label="Attach file"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                placeholder={
                  isId
                    ? 'Jelaskan kendala peralatan, parameter proses, pertanyaan teknologi, atau kasus investasi untuk Mr. Palapa (PALAPA)...'
                    : 'Ask Mr. Palapa (PALAPA) about equipment diagnostics, reliability, technology selection, or CAPEX/ROI cases...'
                }
                className="flex-1 resize-none px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[#101E3A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
              />

              <button
                type="submit"
                disabled={isStreaming || (!input.trim() && attachments.length === 0)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-50 transition-colors shrink-0 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                {isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
