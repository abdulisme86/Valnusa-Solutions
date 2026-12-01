import React, { useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import type { SiteLanguage } from '../../types/vtba';
import {
  MR_PALAPA_POSE_ASSETS,
  type MrPalapaPromptSuggestion,
  type MrPalapaSpeechState,
} from './MrPalapaAnimationController';

interface MrPalapaSpeechBubbleProps {
  speech: MrPalapaSpeechState;
  siteLang: SiteLanguage;
  suggestion?: MrPalapaPromptSuggestion | null;
  onSelectSuggestion?: (suggestion: MrPalapaPromptSuggestion) => void;
  onSendMessage: (text: string) => void;
  onOpenChat: () => void;
  onDismiss: () => void;
  onDisableGreetings: () => void;
  onInteractionChange?: (active: boolean) => void;
}

export const MrPalapaSpeechBubble: React.FC<MrPalapaSpeechBubbleProps> = ({
  speech,
  siteLang,
  suggestion,
  onSelectSuggestion,
  onSendMessage,
  onOpenChat,
  onDismiss,
  onDisableGreetings,
  onInteractionChange,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const isId = siteLang === 'id';

  if (!speech.visible) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) {
      onOpenChat();
      return;
    }
    setQuickInput('');
    onInteractionChange?.(false);
    onSendMessage(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-label={speech.title}
      onMouseEnter={() => onInteractionChange?.(true)}
      onMouseLeave={() => onInteractionChange?.(false)}
      className="relative w-[min(328px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-[0_16px_38px_rgba(16,30,58,0.24)] transition-opacity duration-200"
    >
      {/* Corporate Navy Banner with Official Mr. Palapa Welcome Pose */}
      <div className="relative flex items-center gap-3 bg-gradient-to-r from-[#0D2D62] to-[#101E3A] px-3.5 pt-2.5 pb-2 text-white">
        {!imgFailed && (
          <div className="h-14 w-11 shrink-0 overflow-hidden flex items-end justify-center">
            <img
              src={MR_PALAPA_POSE_ASSETS.welcome}
              alt="Mr. Palapa"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain object-bottom animate-mr-palapa-greet"
            />
          </div>
        )}
        <div className="min-w-0 flex-1 pr-6">
          <div className="font-display text-xs font-bold tracking-wide text-white truncate">
            {speech.title}
          </div>
          <div className="text-[10px] font-medium text-[#75D3F5] truncate">
            VALNUSA AI Assistant · PALAPA
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onInteractionChange?.(false);
            onDismiss();
          }}
          className="absolute right-2 top-2 rounded p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          aria-label={isId ? 'Tutup sapaan Mr. Palapa' : 'Dismiss Mr. Palapa prompt'}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="space-y-2.5 p-3.5">
        <p className="text-xs leading-relaxed text-[#334155] dark:text-slate-200">
          {speech.message}
        </p>

        {speech.variant === 'greeting' && (
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={quickInput}
              onFocus={() => onInteractionChange?.(true)}
              onBlur={() => onInteractionChange?.(false)}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder={isId ? 'Ketik pertanyaan Anda...' : 'Type your message...'}
              aria-label={isId ? 'Ketik pertanyaan Anda...' : 'Type your message...'}
              className="min-w-0 flex-1 rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 px-2.5 py-1.5 text-xs text-[#101E3A] dark:text-white placeholder:text-slate-500 focus:border-[#1686C8] focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D2D62] text-white transition-colors hover:bg-[#1686C8]"
              aria-label={isId ? 'Kirim pesan ke Mr. Palapa' : 'Send message to Mr. Palapa'}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        {suggestion && onSelectSuggestion && speech.variant === 'greeting' && (
          <button
            type="button"
            onClick={() => {
              onInteractionChange?.(false);
              onSelectSuggestion(suggestion);
            }}
            className="flex w-full items-center gap-1.5 rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-800/60 px-2.5 py-1.5 text-left text-[11px] font-medium text-[#101E3A] dark:text-slate-100 transition-colors hover:border-[#1686C8]"
          >
            <Sparkles className="h-3 w-3 shrink-0 text-[#1686C8] dark:text-[#38BDF8]" />
            <span className="truncate">{suggestion.label}</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => {
              onInteractionChange?.(false);
              onOpenChat();
            }}
            className="font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
          >
            {isId ? 'Buka Panel Chat' : 'Open Chat'}
          </button>

          {speech.variant === 'greeting' && (
            <button
              type="button"
              onClick={() => {
                onInteractionChange?.(false);
                onDisableGreetings();
              }}
              className="text-slate-500 dark:text-slate-400 transition-colors hover:text-[#101E3A] dark:hover:text-slate-200 whitespace-nowrap"
            >
              {isId ? 'Senyapkan sapaan' : 'Mute greetings'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
