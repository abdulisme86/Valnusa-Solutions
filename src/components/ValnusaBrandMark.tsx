import React, { useState } from 'react';

interface ValnusaBrandMarkProps {
  variant?: 'header' | 'footer';
  compact?: boolean;
  onDarkSurface?: boolean;
}

export const ValnusaBrandMark: React.FC<ValnusaBrandMarkProps> = ({
  variant,
  compact = false,
  onDarkSurface,
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedVariant: 'header' | 'footer' =
    variant ?? (onDarkSurface ? 'footer' : 'header');
  const isFooter = resolvedVariant === 'footer';

  if (imgError) {
    return (
      <span className="inline-flex flex-col leading-tight whitespace-nowrap shrink-0">
        <span
          className={`font-display font-bold tracking-tight ${
            compact ? 'text-base' : 'text-lg'
          } ${isFooter ? 'text-white' : 'text-[#102747]'}`}
        >
          VALNUSA
        </span>
        <span
          className={`text-[10px] font-medium tracking-wider ${
            isFooter ? 'text-white/90' : 'text-[#526477]'
          }`}
        >
          POWERED BY EXCELLENCE
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center shrink-0 bg-transparent">
      <img
        src={
          isFooter
            ? '/assets/valnusa-logo-footer-white.png'
            : '/assets/valnusa-logo-header.png'
        }
        alt="VALNUSA — Powered by Excellence"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${
          compact ? 'h-8 sm:h-9' : 'h-9 sm:h-10'
        } w-auto object-contain select-none`}
      />
    </span>
  );
};
