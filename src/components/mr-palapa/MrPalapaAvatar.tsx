import React, { useState } from 'react';
import {
  getMrPalapaPoseAsset,
  getMrPalapaStateMotionClass,
  type MrPalapaAnimationState,
} from './MrPalapaAnimationController';

interface MrPalapaAvatarProps {
  animationState: MrPalapaAnimationState;
  size: number;
  isChatOpen: boolean;
  label: string;
  onClick: () => void;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
}

export const MrPalapaAvatar: React.FC<MrPalapaAvatarProps> = ({
  animationState,
  size,
  isChatOpen,
  label,
  onClick,
  onPointerDown,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const poseSrc = getMrPalapaPoseAsset(animationState, 'launcher');
  const stateMotionClass = getMrPalapaStateMotionClass(animationState);

  const ringClass = (() => {
    switch (animationState) {
      case 'thinking':
        return 'border-[#75D3F5] ring-4 ring-[#38BDF8]/25';
      case 'listening':
        return 'border-[#38BDF8] ring-4 ring-[#1686C8]/25';
      case 'confirming':
        return 'border-emerald-300 ring-4 ring-emerald-400/20';
      case 'error':
        return 'border-amber-300 ring-4 ring-amber-400/20';
      default:
        return 'border-white/95 ring-2 ring-[#101E3A]/15';
    }
  })();

  return (
    <div
      className="relative flex flex-col items-center justify-start select-none"
      style={{ width: Math.max(size + 16, 104) }}
    >
      <button
        type="button"
        onPointerDown={onPointerDown}
        onClick={onClick}
        aria-label={
          isChatOpen
            ? 'Mr. Palapa — Minimize assistant panel'
            : 'Mr. Palapa — Open Ask Mr. Palapa assistant'
        }
        title="Mr. Palapa — VALNUSA AI Assistant"
        style={{ width: size, height: size }}
        className={`pointer-events-auto group relative flex shrink-0 cursor-pointer items-end justify-center overflow-hidden rounded-full border-2 bg-gradient-to-b from-[#1686C8] via-[#1262A5] to-[#0D2D62] shadow-[0_10px_28px_rgba(16,30,58,0.34)] transition-transform duration-200 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${ringClass} ${stateMotionClass}`}
      >
        {imageFailed ? (
          <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-white">
            P
          </div>
        ) : (
          <div className="relative h-full w-full animate-mr-palapa-sway">
            <img
              key={poseSrc}
              src={poseSrc}
              alt="Mr. Palapa — VALNUSA AI Assistant"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImageFailed(true)}
              className="animate-mr-palapa-pose-in h-full w-full object-contain object-bottom pt-1 transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </div>
        )}
      </button>

      {!isChatOpen && (
        <button
          type="button"
          onClick={onClick}
          className="pointer-events-auto mt-1.5 rounded-md border border-[#1686C8]/40 bg-[#101E3A]/95 px-2.5 py-1 font-display text-[11px] font-semibold tracking-wide text-white shadow-[0_6px_16px_rgba(16,30,58,0.28)] backdrop-blur-sm transition-colors hover:border-[#38BDF8] hover:bg-[#1686C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] whitespace-nowrap"
        >
          {label}
        </button>
      )}
    </div>
  );
};
