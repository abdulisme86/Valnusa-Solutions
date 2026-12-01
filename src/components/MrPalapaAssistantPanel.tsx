import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  Cpu,
  Factory,
  FileText,
  Maximize2,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  ADVISORY_MODES,
  PALAPA_PLATFORM_URL,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AttachmentItem,
  type EnterpriseOverviewPayload,
  type IndustrialAssetRecord,
  type MrPalapaPanelTarget,
  type SiteLanguage,
} from '../types/vtba';

interface MrPalapaAssistantPanelProps {
  panelTarget: MrPalapaPanelTarget;
  siteLang: SiteLanguage;
  isAuthenticated: boolean;
  userEmail: string | null;
  overview: EnterpriseOverviewPayload | null;
  activeAsset: IndustrialAssetRecord | null;
  messages: AdvisoryMessage[];
  mode: AdvisoryMode;
  isStreaming: boolean;
  streamingText: string;
  errorBanner: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onChangeMode: (mode: AdvisoryMode) => void;
  onNewSession: () => void;
  onSendMessage: (text: string, attachments: AttachmentItem[]) => Promise<void>;
  onStopStreaming: () => void;
  onDismissError: () => void;
  onExpandFullConsole: () => void;
  onOpenReportStudio: () => void;
}

export const MrPalapaAssistantPanel: React.FC<MrPalapaAssistantPanelProps> = ({
  panelTarget,
  siteLang,
  isAuthenticated,
  userEmail,
  overview,
  activeAsset,
  messages,
  mode,
  isStreaming,
  streamingText,
  errorBanner,
  onClose,
  onSignIn,
  onChangeMode,
  onNewSession,
  onSendMessage,
  onStopStreaming,
  onDismissError,
  onExpandFullConsole,
  onOpenReportStudio,
}) => {
  const isId = siteLang === 'id';
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (panelTarget.isOpen && panelTarget.promptSeed) {
      setInput(panelTarget.promptSeed);
    }
  }, [panelTarget.isOpen, panelTarget.promptSeed]);

  if (!panelTarget.isOpen) return null;

  const activePlant = overview?.plants.find(
    (p) => p.id === (panelTarget.plantId || activeAsset?.plantId)
  );

  const policyBlocksExternal =
    Boolean(overview) && !overview!.organization.aiExternalTransferAllowed;

  const contextualPrompts = activeAsset
    ? [
        `Diagnose ${activeAsset.assetTag} (${activeAsset.name}) using authorized specs, operational logs, and field priorities.`,
        `What field verification measurements are still missing before recommending corrective modifications for ${activeAsset.assetTag}?`,
        `Summarize reliability risks and maintenance strategy options for ${activeAsset.assetTag}.`,
      ]
    : [
        overview
          ? `Summarize critical attention items across ${overview.organization.name} (${overview.assets.length} registered assets).`
          : 'Analyze rotating equipment reliability, cavitation checks, and condition monitoring priorities.',
        'Outline a structured Root Cause Analysis (RCA) checklist separating verified field readings from engineering assumptions.',
        'Evaluate CAPEX/OPEX and payback criteria for upgrading auxiliary rotating equipment.',
      ];

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming || !input.trim()) return;
    const text = input.trim();
    setInput('');
    await onSendMessage(text, []);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#101E3A]/45 backdrop-blur-[1px]">
      <div
        className="w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-[#DCE4EE] dark:border-slate-800 flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Mr. Palapa Assistant Panel"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between gap-3 bg-[#101E3A] text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>PALAPA · MR. PALAPA ASSISTANT</span>
            </div>
            <div className="mt-0.5 font-display text-base font-bold truncate">
              {panelTarget.contextTitle ||
                activeAsset?.name ||
                overview?.organization.name ||
                (isId ? 'Inteligensi Rekayasa & Aset' : 'Industrial Intelligence Agent')}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onNewSession}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              title={isId ? 'Percakapan Baru' : 'New Thread'}
              aria-label="New thread"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExpandFullConsole}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              title={isId ? 'Buka Konsol Penuh' : 'Expand Full Console'}
              aria-label="Expand console"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              aria-label="Close Mr. Palapa Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Verified Context Metadata Strip */}
        <div className="px-5 py-2.5 bg-[#F6F9FC] dark:bg-slate-950 border-b border-[#DCE4EE] dark:border-slate-800 text-[11px] text-[#526477] dark:text-slate-300 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1 font-medium text-[#101E3A] dark:text-white">
              <Building2 className="w-3.5 h-3.5 text-[#1686C8]" />
              {overview ? overview.organization.name : 'Public Advisory Scope'}
            </span>
            {activePlant && (
              <span className="inline-flex items-center gap-1">
                <Factory className="w-3.5 h-3.5 text-[#1686C8]" />
                {activePlant.code}
              </span>
            )}
            {activeAsset && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <Cpu className="w-3.5 h-3.5" />
                {activeAsset.assetTag}
              </span>
            )}
            {userEmail && <span className="truncate">{userEmail}</span>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {ADVISORY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    mode === m.id
                      ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                      : 'text-[#526477] dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
            >
              <span>mr-palapa.ai.studio</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!isAuthenticated && overview === null && (
            <div className="p-3.5 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#526477] dark:text-slate-300">
                Sign in with Google to attach authorized organization, plant, and asset context.
              </span>
              <button
                type="button"
                onClick={onSignIn}
                className="px-3 py-1.5 rounded-md bg-[#1686C8] text-white font-semibold shrink-0"
              >
                Sign In
              </button>
            </div>
          )}

          {policyBlocksExternal && (
            <div className="p-3.5 rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Organization AI Policy blocks sending tenant records to external AI engines.
              </span>
            </div>
          )}

          {messages.length === 0 && !isStreaming ? (
            <div className="space-y-4">
              <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? 'Ajukan pertanyaan teknis, keandalan, atau evaluasi bisnis. Mr. Palapa menerima konteks organisasi, pabrik, aset, log sampel/manual, dan dokumen teknis terotorisasi secara otomatis.'
                  : 'Ask Mr. Palapa about asset diagnostics, reliability, technology selection, or investment feasibility. Authorized org, plant, asset, operational logs, and technical docs are verified server-side.'}
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526477] dark:text-slate-400">
                  {isId ? 'Saran Pertanyaan Kontekstual' : 'Contextual Starter Prompts'}
                </div>
                {contextualPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setInput(p)}
                    className="w-full text-left p-3 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] text-xs text-[#101E3A] dark:text-slate-200 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-xl border text-xs ${
                    msg.role === 'user'
                      ? 'bg-[#F6F9FC] dark:bg-slate-950 border-[#DCE4EE] dark:border-slate-800'
                      : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-[#101E3A] dark:text-white">
                      {msg.role === 'user' ? 'Engineer Inquiry' : 'Mr. Palapa (PALAPA)'}
                    </span>
                    {msg.role === 'advisor' && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#526477] hover:text-[#1686C8]"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  {msg.role === 'user' ? (
                    <div className="whitespace-pre-wrap text-[#101E3A] dark:text-slate-200 leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="valnusa-prose text-xs text-slate-800 dark:text-slate-200">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}

              {isStreaming && (
                <div className="p-3.5 rounded-xl border border-[#1686C8]/40 bg-white dark:bg-slate-900 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      Mr. Palapa · Analyzing authorized context...
                    </span>
                    <button
                      type="button"
                      onClick={onStopStreaming}
                      className="inline-flex items-center gap-1 text-red-600 font-semibold"
                    >
                      <Square className="w-3 h-3 fill-current" /> Stop
                    </button>
                  </div>
                  <div className="valnusa-prose text-xs text-slate-800 dark:text-slate-200">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {streamingText || 'Retrieving authorized engineering context...'}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Composer */}
        <div className="p-4 border-t border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
          {errorBanner && (
            <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <span>{errorBanner}</span>
              <button type="button" onClick={onDismissError} aria-label="Dismiss error">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-end gap-2">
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
                activeAsset
                  ? `Ask Mr. Palapa about ${activeAsset.assetTag}...`
                  : 'Ask Mr. Palapa about assets, operations, or feasibility...'
              }
              className="flex-1 resize-none px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim() || policyBlocksExternal}
              className="px-4 py-2.5 min-h-[42px] rounded-lg bg-[#1686C8] text-white text-xs font-semibold hover:bg-[#1272AC] disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>

          {messages.length > 0 && !isStreaming && (
            <div className="flex items-center justify-between text-[11px] text-[#526477] dark:text-slate-400">
              <button
                type="button"
                onClick={onExpandFullConsole}
                className="font-semibold text-[#1686C8] hover:underline"
              >
                Open Full PALAPA Console
              </button>
              <button
                type="button"
                onClick={onOpenReportStudio}
                className="inline-flex items-center gap-1 font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
              >
                <FileText className="w-3.5 h-3.5" />
                Generate PDF Report
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
