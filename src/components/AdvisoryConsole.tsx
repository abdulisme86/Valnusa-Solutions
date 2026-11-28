import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Menu,
  Paperclip,
  Plus,
  Send,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADVISORY_MODES,
  INDUSTRY_VERTICALS,
  SERVICE_MODULES,
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AttachmentItem,
  type LanguagePreference,
  type OutputFormat,
  type ServiceModuleId,
} from '../types/vtba';

interface AdvisoryConsoleProps {
  activeServiceId: ServiceModuleId;
  onSelectService: (serviceId: ServiceModuleId) => void;
  onBackHome?: () => void;
  onOpenCalculators?: () => void;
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
}

export const AdvisoryConsole: React.FC<AdvisoryConsoleProps> = ({
  activeServiceId,
  onSelectService,
  onBackHome,
  onOpenCalculators,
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
}) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const [inspectImgFailed, setInspectImgFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeService =
    SERVICE_MODULES.find((s) => s.id === activeServiceId) || SERVICE_MODULES[0];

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
    anchor.download = `valnusa-advisory-report-${index + 1}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const activeModeMeta = ADVISORY_MODES.find((m) => m.id === mode) || ADVISORY_MODES[0];

  return (
    <div className="flex flex-1 min-h-[calc(100vh-4rem)] bg-[#F4F7FA] dark:bg-slate-950">
      {/* Mobile Sidebar Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Control & History Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-40 w-[272px] shrink-0 bg-white dark:bg-slate-900 border-r border-[#DCE4EE] dark:border-slate-800 flex flex-col transition-transform duration-150 lg:static lg:translate-x-0`}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNewSession();
              setSidebarOpen(false);
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-[#102747] text-white hover:bg-[#147FA8] dark:bg-[#147FA8] dark:hover:bg-[#116b8e] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            New Consultation
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Advisory Parameters */}
        <div className="p-4 space-y-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Advisory Operating Mode
            </label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {ADVISORY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    mode === m.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
              Industry Vertical
            </label>
            <select
              id="industry-select"
              value={industry}
              onChange={(e) => onChangeIndustry(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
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
              Advisory Language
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
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Output Format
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
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
            <span>Consultations</span>
            <span className="font-mono tabular-nums">{sessions.length}</span>
          </div>

          {sessions.length === 0 ? (
            <div className="px-2 py-6 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isAuthenticated
                ? 'Start a consultation to save your advisory history across sessions.'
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
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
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

      {/* Main Advisory Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Service Switcher & Context Toolbar */}
        <div className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="px-4 sm:px-6 pt-2.5 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="px-2.5 py-1.5 text-xs font-medium text-[#526477] dark:text-slate-400 hover:text-[#102747] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                Home /
              </button>
            )}
            {SERVICE_MODULES.map((svc) => {
              const active = svc.id === activeService.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onSelectService(svc.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#102747] text-white dark:bg-[#147FA8]'
                      : 'text-[#526477] dark:text-slate-400 hover:bg-[#F4F7FA] dark:hover:bg-slate-800 hover:text-[#102747] dark:hover:text-white'
                  }`}
                >
                  {svc.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#526477] dark:text-slate-400 hover:text-[#102747] dark:hover:text-slate-100 lg:hidden"
                aria-label="Open consultation settings"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#526477] dark:text-slate-400 min-w-0">
                <span className="font-semibold text-[#102747] dark:text-slate-100 truncate">
                  {activeService.title} Workspace
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activeModeMeta.shortLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{industry}</span>
                {accessTier === 'internal_verified' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#147FA8] dark:text-[#20B9D2] font-medium">
                      Internal Authorized
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onNewSession}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300 hover:bg-[#F4F7FA] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Clear Conversation
                </button>
              )}
              {messages.length > 0 && !isStreaming && onCreateReport && (
                <button
                  type="button"
                  onClick={onCreateReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Create Report
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Advisory Thread or Welcome Briefing */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-4xl mx-auto">
            {messages.length === 0 && !isStreaming ? (
              <div className="space-y-6">
                {/* Active Service Workspace Welcome Card */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                        VALNUSA · {activeService.indexLabel}
                      </div>
                      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#102747] dark:text-slate-100 text-balance">
                        {activeService.title} Workspace
                      </h1>
                      <p className="mt-3 text-sm sm:text-[15px] text-[#526477] dark:text-slate-300 leading-relaxed max-w-xl">
                        {activeService.workspaceWelcome}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#526477] dark:text-slate-400">
                        {activeService.scope.slice(0, 4).map((scItem) => (
                          <span key={scItem} className="inline-flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-[#20B9D2]" aria-hidden="true" />
                            {scItem}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-[#526477] dark:text-slate-400">
                      <span>Automatic domain identification enabled</span>
                      {onOpenCalculators && (
                        <button
                          type="button"
                          onClick={onOpenCalculators}
                          className="font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline"
                        >
                          Open Engineering &amp; ROI Calculators
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-5 relative min-h-[190px] bg-[#102747]">
                    {!bannerImgFailed ? (
                      <img
                        src="/src/assets/images/valnusa_engineering_banner_1795835883373.jpg"
                        alt="Industrial centrifugal pump and stainless steel piping manifold in a manufacturing facility"
                        referrerPolicy="no-referrer"
                        onError={() => setBannerImgFailed(true)}
                        className="w-full h-full object-cover opacity-90"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-xs text-sky-100">
                        VALNUSA · {activeService.title}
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
                    <h2 className="font-display text-base font-bold text-[#102747] dark:text-slate-100">
                      Equipment Photo &amp; Datasheet Review
                    </h2>
                    <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-400 leading-relaxed">
                      Attach pump curves, P&amp;ID excerpts, nameplate photos, vibration spectra, or
                      PDF datasheets directly below. VTBA separates visible observations from
                      inferred conditions and states missing parameters transparently.
                    </p>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#102747] dark:text-slate-200 hover:bg-[#F4F7FA] dark:hover:bg-slate-800 transition-colors"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-[#147FA8]" />
                        Attach Photo or Datasheet
                      </button>
                    </div>
                  </div>
                </div>

                {/* Service Starter Scenarios */}
                <div>
                  <h2 className="font-display text-sm font-bold text-[#102747] dark:text-slate-100 mb-3">
                    {activeService.title} Consultation Starters
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeService.starterPrompts.map((sc) => (
                      <button
                        key={sc.title}
                        type="button"
                        onClick={() => {
                          onChangeMode(activeService.defaultMode);
                          onChangeIndustry(sc.industry);
                          setInput(sc.prompt);
                        }}
                        className="text-left p-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl hover:border-[#147FA8] dark:hover:border-[#20B9D2] transition-colors min-h-[44px]"
                      >
                        <div className="text-xs text-[#147FA8] dark:text-[#20B9D2] font-medium">
                          {sc.meta} · {sc.industry}
                        </div>
                        <div className="mt-1 font-display text-sm font-bold text-[#102747] dark:text-slate-100">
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
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {msg.role === 'user' ? 'Client / Engineer Inquiry' : 'VALNUSA Advisory Report'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ADVISORY_MODES.find((m) => m.id === msg.mode)?.shortLabel || 'Advisory'}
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
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                      <div className="vtba-prose text-slate-800 dark:text-slate-200">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                ))}

                {isStreaming && (
                  <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        VALNUSA Advisory Report · Generating Analysis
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
                      <div className="vtba-prose text-slate-800 dark:text-slate-200">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingText}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        Evaluating engineering parameters, standards, and business impact...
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
                  Attached Worksheet: <strong className="font-semibold">{calculationContext.title}</strong>
                </span>
                <button
                  type="button"
                  onClick={onClearCalculationContext}
                  className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 shrink-0"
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
                      <ImageIcon className="w-3.5 h-3.5 text-[#0F4C81] dark:text-sky-400 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-[#0F4C81] dark:text-sky-400 shrink-0" />
                    )}
                    <span className="truncate max-w-[180px]">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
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
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shrink-0"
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
                placeholder="Describe your industrial problem, equipment parameters, technology question, or business case..."
                className="flex-1 resize-none px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />

              <button
                type="submit"
                disabled={isStreaming || (!input.trim() && attachments.length === 0)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] disabled:opacity-50 transition-colors shrink-0 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                Advise
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
