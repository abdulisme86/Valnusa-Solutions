import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Lightbulb,
  Loader2,
  Mail,
  MessageSquare,
  Minus,
  Package,
  Settings,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type {
  FloatingPalapaChatResponse,
  PalapaFloatingContextType,
  PalapaHealthStatus,
} from '../../lib/enterpriseApi';
import { PALAPA_PLATFORM_URL, type SiteLanguage, type WorkspaceTab } from '../../types/vtba';
import {
  getMrPalapaPoseAsset,
  getMrPalapaStateMotionClass,
  type MrPalapaAnimationState,
  type MrPalapaPromptSuggestion,
} from './MrPalapaAnimationController';

export interface FloatingChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: FloatingPalapaChatResponse;
  createdAt: string;
}

interface MrPalapaChatPanelProps {
  siteLang: SiteLanguage;
  messages: FloatingChatMessage[];
  contextType: PalapaFloatingContextType;
  onChangeContextType: (next: PalapaFloatingContextType) => void;
  starterPrompts: MrPalapaPromptSuggestion[];
  health: PalapaHealthStatus | null;
  sending: boolean;
  animationState: MrPalapaAnimationState;
  error: string | null;
  lastFailedQuery: string | null;
  activeAssetLabel?: string | null;
  onSendMessage: (text: string, overrideContextType?: PalapaFloatingContextType) => void;
  onClearChat: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onOpenFullWorkspace?: () => void;
  onQuickNavigate?: (
    tab: WorkspaceTab,
    opts?: {
      hubTab?: 'overview' | 'products' | 'technologies' | 'integrated';
      solutionId?: null;
    }
  ) => void;
  onInputFocusOrType: () => void;
  onInputBlurEmpty: () => void;
}

const CONTEXT_OPTIONS: {
  id: PalapaFloatingContextType;
  en: string;
  idLabel: string;
}[] = [
  { id: 'general', en: 'General', idLabel: 'Umum' },
  { id: 'maintenance', en: 'Maintenance', idLabel: 'Pemeliharaan' },
  { id: 'reliability', en: 'Reliability', idLabel: 'Keandalan' },
  { id: 'troubleshooting', en: 'Troubleshooting', idLabel: 'Troubleshooting' },
  { id: 'asset_health', en: 'Asset Health', idLabel: 'Kondisi Aset' },
  { id: 'calculation', en: 'Engineering Calc', idLabel: 'Kalkulasi' },
];

export const MrPalapaChatPanel: React.FC<MrPalapaChatPanelProps> = ({
  siteLang,
  messages,
  contextType,
  onChangeContextType,
  starterPrompts,
  health,
  sending,
  animationState,
  error,
  lastFailedQuery,
  activeAssetLabel,
  onSendMessage,
  onClearChat,
  onMinimize,
  onClose,
  onOpenFullWorkspace,
  onQuickNavigate,
  onInputFocusOrType,
  onInputBlurEmpty,
}) => {
  const isId = siteLang === 'id';
  const [inputText, setInputText] = useState('');
  const [showContextBar, setShowContextBar] = useState(false);
  const [expandedDetailIds, setExpandedDetailIds] = useState<Record<string, boolean>>({});
  const [headerImgFailed, setHeaderImgFailed] = useState(false);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending, error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;
    setInputText('');
    onSendMessage(trimmed);
  };

  const toggleDetails = (msgId: string) => {
    setExpandedDetailIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const headerPoseSrc = getMrPalapaPoseAsset(animationState, 'header');
  const headerMotionClass = getMrPalapaStateMotionClass(animationState);

  const statusMeta = (() => {
    if (!health) {
      return {
        label: isId ? 'Memeriksa status PALAPA...' : 'Checking status...',
        dotClass: 'bg-slate-400',
        tone: 'text-slate-300',
      };
    }
    if (health.upstreamReachable) {
      return {
        label: isId ? 'Terhubung · PALAPA API' : 'Online · PALAPA API',
        dotClass: 'bg-emerald-400',
        tone: 'text-emerald-300',
      };
    }
    if (!health.upstreamConfigured && health.localPreviewAvailable) {
      return {
        label: isId
          ? 'Pratinjau Lokal · API belum dikonfigurasi'
          : 'Local Preview · PALAPA API not configured',
        dotClass: 'bg-[#38BDF8]',
        tone: 'text-[#75D3F5]',
      };
    }
    if (health.upstreamConfigured && !health.upstreamReachable && health.localPreviewAvailable) {
      return {
        label: isId
          ? 'Pratinjau Lokal · API tidak terjangkau'
          : 'Local Preview · API unreachable',
        dotClass: 'bg-amber-400',
        tone: 'text-amber-300',
      };
    }
    return {
      label: isId ? 'Layanan PALAPA Offline' : 'PALAPA Unavailable',
      dotClass: 'bg-amber-400',
      tone: 'text-amber-300',
    };
  })();

  return (
    <section
      aria-label={isId ? 'Asisten AI Mr. Palapa' : 'Mr. Palapa AI Assistant'}
      className="pointer-events-auto flex flex-col w-[min(390px,calc(100vw-24px))] h-[min(590px,calc(100dvh-124px))] rounded-2xl border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 shadow-[0_22px_50px_rgba(16,30,58,0.28)] overflow-hidden"
    >
      {/* Official Deep Navy Header matching Mockup with Dynamic Mr. Palapa Pose */}
      <div className="relative bg-gradient-to-r from-[#0D2D62] via-[#0F3673] to-[#101E3A] text-white px-4 pt-3 pb-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-end gap-3 min-w-0">
            <div className="relative w-[76px] h-[72px] shrink-0 overflow-hidden flex items-end justify-center -mb-2.5">
              {headerImgFailed ? (
                <div className="w-12 h-12 mb-2 rounded-full bg-[#1686C8] flex items-center justify-center font-display text-lg font-bold text-white">
                  P
                </div>
              ) : (
                <img
                  key={headerPoseSrc}
                  src={headerPoseSrc}
                  alt="Mr. Palapa — VALNUSA AI Assistant"
                  referrerPolicy="no-referrer"
                  onError={() => setHeaderImgFailed(true)}
                  className={`animate-mr-palapa-pose-in h-full w-full object-contain object-bottom ${headerMotionClass}`}
                />
              )}
            </div>

            <div className="min-w-0 pb-1">
              <div className="font-display text-lg font-bold leading-tight text-white truncate">
                Mr. Palapa
              </div>
              <div className="text-[11px] font-medium text-slate-200 truncate">
                VALNUSA AI Assistant
              </div>
              <div className={`mt-1 flex items-center gap-1.5 text-[11px] font-medium ${statusMeta.tone}`}>
                <span className={`w-2 h-2 rounded-full shrink-0 ${statusMeta.dotClass}`} />
                <span className="truncate">{statusMeta.label}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 self-start shrink-0">
            <button
              type="button"
              onClick={() => setShowContextBar((prev) => !prev)}
              title={isId ? 'Pilih topik konteks' : 'Select topic context'}
              aria-label={isId ? 'Pilih topik konteks' : 'Select topic context'}
              className={`p-1.5 rounded-md transition-colors ${
                showContextBar
                  ? 'bg-white/20 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onMinimize}
              title={isId ? 'Perkecil' : 'Minimize'}
              aria-label={isId ? 'Perkecil panel chat' : 'Minimize chat panel'}
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title={isId ? 'Tutup' : 'Close'}
              aria-label={isId ? 'Tutup panel chat' : 'Close chat panel'}
              className="p-1.5 rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Collapsible Context Selector Bar */}
        {showContextBar && (
          <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center gap-1 overflow-x-auto pb-0.5">
            {CONTEXT_OPTIONS.map((opt) => {
              const active = contextType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeContextType(opt.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#1686C8] text-white'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {isId ? opt.idLabel : opt.en}
                </button>
              );
            })}
          </div>
        )}

        {activeAssetLabel && (
          <div className="mt-2 text-[11px] text-[#75D3F5] flex items-center justify-between gap-2 border-t border-white/15 pt-1.5">
            <span className="truncate font-mono">
              {isId ? 'Aset aktif:' : 'Active asset:'} {activeAssetLabel}
            </span>
            {onOpenFullWorkspace && (
              <button
                type="button"
                onClick={onOpenFullWorkspace}
                className="text-[11px] font-semibold underline hover:text-white whitespace-nowrap shrink-0"
              >
                {isId ? 'Buka Workspace' : 'Open Workspace'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Conversation Thread / Welcome Screen matching Uploaded Mockup */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#F6F9FC] dark:bg-slate-950">
        {messages.length === 0 ? (
          <div className="space-y-3">
            {/* Welcome Card */}
            <div className="rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-xs">
              <p className="text-[13px] font-medium text-[#101E3A] dark:text-white leading-snug">
                {isId
                  ? 'Halo! Saya Mr. Palapa, Asisten AI VALNUSA.'
                  : "Hello! I'm Mr. Palapa, VALNUSA's AI Assistant."}
              </p>
              <p className="text-[12.5px] text-[#334155] dark:text-slate-300 leading-relaxed">
                {isId
                  ? 'Saya dapat membantu Anda menjelajahi solusi pemeliharaan dan keandalan industri, menemukan produk yang relevan, memahami topik teknis, dan terhubung dengan tim kami.'
                  : 'I can help you explore our industrial maintenance and reliability solutions, find relevant products, understand technical topics, and connect with our team.'}
              </p>
            </div>

            {/* 5 Official Quick-Action Buttons matching Uploaded Mockup */}
            <div className="space-y-2 max-w-[272px] mx-auto">
              <button
                type="button"
                onClick={() => {
                  onInputFocusOrType();
                  inputRef.current?.focus();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100 shadow-2xs hover:border-[#1686C8] hover:text-[#0D2D62] dark:hover:text-[#38BDF8] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#0D2D62] dark:text-[#38BDF8]" />
                <span>{isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onQuickNavigate) {
                    onQuickNavigate('products', { hubTab: 'products' });
                  } else {
                    void onSendMessage(
                      isId
                        ? 'Produk dan peralatan industri apa saja yang tersedia di VALNUSA?'
                        : 'What industrial products and equipment solutions does VALNUSA offer?',
                      'process_engineering'
                    );
                  }
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100 shadow-2xs hover:border-[#1686C8] hover:text-[#0D2D62] dark:hover:text-[#38BDF8] transition-colors"
              >
                <Package className="w-3.5 h-3.5 text-[#0D2D62] dark:text-[#38BDF8]" />
                <span>{isId ? 'Temukan Produk' : 'Find Products'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onQuickNavigate) {
                    onQuickNavigate('solutions', { solutionId: null });
                  } else {
                    void onSendMessage(
                      isId
                        ? 'Jelaskan solusi pemeliharaan dan keandalan industri VALNUSA.'
                        : 'Explain VALNUSA industrial maintenance and reliability solutions.',
                      'reliability'
                    );
                  }
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100 shadow-2xs hover:border-[#1686C8] hover:text-[#0D2D62] dark:hover:text-[#38BDF8] transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#0D2D62] dark:text-[#38BDF8]" />
                <span>{isId ? 'Jelajahi Solusi' : 'Explore Solutions'}</span>
              </button>

              <button
                type="button"
                disabled={sending}
                onClick={() =>
                  void onSendMessage(
                    starterPrompts[1]?.prompt ||
                      (isId
                        ? 'Bagaimana pendekatan VALNUSA dalam troubleshooting dan condition monitoring peralatan kritis?'
                        : 'How does VALNUSA approach troubleshooting and condition monitoring for critical plant equipment?'),
                    'troubleshooting'
                  )
                }
                className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100 shadow-2xs hover:border-[#1686C8] hover:text-[#0D2D62] dark:hover:text-[#38BDF8] transition-colors disabled:opacity-50"
              >
                <Settings className="w-3.5 h-3.5 text-[#0D2D62] dark:text-[#38BDF8]" />
                <span>{isId ? 'Asisten Teknis' : 'Technical Assistant'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onQuickNavigate) {
                    onQuickNavigate('contact');
                  } else {
                    void onSendMessage(
                      isId
                        ? 'Bagaimana cara menghubungi tim engineering VALNUSA untuk diskusi atau RFQ?'
                        : 'How can I contact the VALNUSA engineering team for consultation or RFQ?',
                      'general'
                    );
                  }
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100 shadow-2xs hover:border-[#1686C8] hover:text-[#0D2D62] dark:hover:text-[#38BDF8] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#0D2D62] dark:text-[#38BDF8]" />
                <span>{isId ? 'Hubungi VALNUSA' : 'Contact VALNUSA'}</span>
              </button>
            </div>

            {starterPrompts.length > 0 && (
              <div className="pt-2 border-t border-[#DCE4EE]/70 dark:border-slate-800 space-y-1.5">
                <div className="text-[11px] font-semibold text-[#526477] dark:text-slate-400">
                  {isId ? 'Pertanyaan Cepat Sesuai Halaman' : 'Suggested Topics'}
                </div>
                {starterPrompts.slice(0, 2).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={sending}
                    onClick={() => onSendMessage(item.prompt, item.contextType)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-[#101E3A] dark:text-slate-100 hover:border-[#1686C8] transition-colors disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-xl rounded-br-xs bg-[#0D2D62] text-white px-3.5 py-2 text-xs leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const s = msg.structured;
            const hasDetails = Boolean(
              s &&
                (s.sources.length > 0 ||
                  s.insights.length > 0 ||
                  s.recommended_actions.length > 0 ||
                  s.assumptions.length > 0 ||
                  s.limitations.length > 0)
            );
            const isExpanded = Boolean(expandedDetailIds[msg.id]);

            return (
              <div
                key={msg.id}
                className="rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2 text-xs text-[#101E3A] dark:text-slate-100 shadow-2xs"
              >
                {s?.summary && (
                  <div className="font-semibold text-[#1686C8] dark:text-[#38BDF8] leading-relaxed">
                    {s.summary}
                  </div>
                )}

                <div className="whitespace-pre-wrap leading-relaxed text-[#1E293B] dark:text-slate-200">
                  {msg.content}
                </div>

                {s && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-[#526477] dark:text-slate-400">
                    <span>
                      {s.engine === 'external_palapa_api'
                        ? 'PALAPA Intelligence API'
                        : isId
                        ? 'Pratinjau Lokal (API PALAPA eksternal tidak terhubung)'
                        : 'Local Preview (External PALAPA API not connected)'}
                    </span>

                    {hasDetails && (
                      <button
                        type="button"
                        onClick={() => toggleDetails(msg.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                      >
                        <span>
                          {isExpanded
                            ? isId
                              ? 'Sembunyikan Rincian'
                              : 'Hide Details'
                            : isId
                            ? 'Sumber & Rekomendasi'
                            : 'Sources & Actions'}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                )}

                {s && hasDetails && isExpanded && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-[#526477] dark:text-slate-300">
                    {s.insights.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-white">
                          {isId ? 'Temuan Utama' : 'Key Insights'}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                          {s.insights.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {s.recommended_actions.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-white">
                          {isId ? 'Langkah Rekomendasi' : 'Recommended Actions'}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                          {s.recommended_actions.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {s.sources.length > 0 && (
                      <div>
                        <div className="font-semibold text-[#101E3A] dark:text-white">
                          {isId ? 'Referensi / Sumber' : 'Sources / References'}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                          {s.sources.map((src, idx) => (
                            <li key={idx}>
                              {typeof src === 'string'
                                ? src
                                : [src.title || src.document, src.section]
                                    .filter(Boolean)
                                    .join(' · ') || JSON.stringify(src)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(s.assumptions.length > 0 || s.limitations.length > 0) && (
                      <div>
                        <div className="font-semibold text-amber-700 dark:text-amber-300">
                          {isId ? 'Asumsi & Batasan' : 'Assumptions & Limitations'}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                          {[...s.assumptions, ...s.limitations].map((note, idx) => (
                            <li key={idx}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-center gap-2 rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs text-[#526477] dark:text-slate-300">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1686C8] dark:text-[#38BDF8] shrink-0" />
            <span>
              {isId ? 'Mr. Palapa sedang menganalisis...' : 'Mr. Palapa is analyzing...'}
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3 text-xs text-slate-800 dark:text-amber-100 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {isId ? 'Tidak dapat terhubung ke PALAPA' : 'Unable to complete PALAPA request'}
                </div>
                <p className="mt-0.5 text-[11px]">{error}</p>
              </div>
            </div>
            {lastFailedQuery && (
              <button
                type="button"
                onClick={() => onSendMessage(lastFailedQuery)}
                className="px-2.5 py-1 rounded border border-amber-400 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-900 dark:text-white hover:bg-amber-100 dark:hover:bg-slate-800"
              >
                {isId ? 'Coba Lagi' : 'Retry'}
              </button>
            )}
          </div>
        )}

        <div ref={threadEndRef} />
      </div>

      {/* Composer + Footer Utility Bar matching Uploaded Mockup */}
      <div className="border-t border-[#DCE4EE] dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 pt-2.5 pb-2.5 shrink-0 space-y-2">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onFocus={onInputFocusOrType}
            onBlur={() => {
              if (!inputText.trim()) onInputBlurEmpty();
            }}
            onChange={(e) => {
              setInputText(e.target.value);
              onInputFocusOrType();
            }}
            placeholder={isId ? 'Ketik pesan Anda...' : 'Type your message...'}
            aria-label={isId ? 'Ketik pesan Anda...' : 'Type your message...'}
            className="min-w-0 flex-1 rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 px-3 py-2 text-xs text-[#101E3A] dark:text-white placeholder:text-slate-500 focus:border-[#1686C8] focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            aria-label={isId ? 'Kirim pesan' : 'Send message'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0D2D62] text-white transition-colors hover:bg-[#1686C8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="w-4 h-4 translate-x-[0.5px]"
            >
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </form>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#526477] dark:text-slate-400 px-0.5">
          <button
            type="button"
            onClick={onClearChat}
            disabled={sending || messages.length === 0}
            className="inline-flex items-center gap-1 hover:text-[#101E3A] dark:hover:text-white disabled:opacity-40 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>{isId ? 'Hapus Chat' : 'Clear Chat'}</span>
          </button>

          <a
            href={PALAPA_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#1686C8] dark:hover:text-[#38BDF8] transition-colors"
          >
            Powered by <span className="font-semibold text-[#101E3A] dark:text-white">PALAPA</span>
          </a>
        </div>
      </div>
    </section>
  );
};
