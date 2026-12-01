import React from 'react';
import { ExternalLink, Factory, Home, Layers, Menu, Sparkles } from 'lucide-react';
import { PALAPA_PLATFORM_URL, type SiteLanguage, type WorkspaceTab } from '../types/vtba';

interface MobileBottomNavProps {
  activeTab: WorkspaceTab;
  siteLang: SiteLanguage;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenMore: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  siteLang,
  onNavigateTab,
  onOpenMore,
}) => {
  const isId = siteLang === 'id';

  const itemClass = (active: boolean) =>
    `flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[11px] font-medium transition-colors ${
      active
        ? 'text-[#1686C8] dark:text-[#38BDF8] font-semibold'
        : 'text-[#526477] dark:text-slate-400 hover:text-[#101E3A] dark:hover:text-white'
    }`;

  return (
    <nav
      aria-label={isId ? 'Navigasi Cepat Bawah' : 'Mobile Bottom Navigation'}
      className="fixed bottom-0 inset-x-0 z-30 xl:hidden h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-[#DCE4EE] dark:border-slate-800 px-1 flex items-center justify-around"
    >
      <button
        type="button"
        onClick={() => onNavigateTab('home')}
        className={itemClass(activeTab === 'home')}
      >
        <Home className="w-4 h-4" />
        <span>{isId ? 'Beranda' : 'Home'}</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateTab('solutions')}
        className={itemClass(activeTab === 'solutions' || activeTab === 'services' || activeTab === 'service-detail')}
      >
        <Layers className="w-4 h-4" />
        <span>{isId ? 'Solusi' : 'Solutions'}</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateTab('industries')}
        className={itemClass(activeTab === 'industries')}
      >
        <Factory className="w-4 h-4" />
        <span>{isId ? 'Industri' : 'Industries'}</span>
      </button>

      <a
        href={PALAPA_PLATFORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="PALAPA — mr-palapa.ai.studio"
        className="flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[11px] font-semibold text-[#101E3A] dark:text-white"
      >
        <span className="relative inline-flex items-center justify-center w-8 h-7 rounded-md bg-[#1686C8] text-white">
          <Sparkles className="w-3.5 h-3.5" />
          <ExternalLink className="w-2.5 h-2.5 absolute -top-1 -right-1 text-[#75D3F5] bg-[#101E3A] rounded-full p-[1px]" />
        </span>
        <span className="text-[#1686C8] dark:text-[#38BDF8]">PALAPA</span>
      </a>

      <button
        type="button"
        onClick={onOpenMore}
        className={itemClass(
          activeTab === 'about' ||
            activeTab === 'products' ||
            activeTab === 'technologies' ||
            activeTab === 'insights' ||
            activeTab === 'contact' ||
            activeTab === 'digital-workspace'
        )}
      >
        <Menu className="w-4 h-4" />
        <span>{isId ? 'Lainnya' : 'More'}</span>
      </button>
    </nav>
  );
};
