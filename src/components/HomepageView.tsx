import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  ChevronRight,
  Cpu,
  Factory,
  FileText,
  FolderKanban,
  Handshake,
  Layers,
  Lightbulb,
  Mail,
  Package,
  Settings2,
  Sparkles,
} from 'lucide-react';
import {
  HERO_MEDIA,
  INDUSTRY_DETAILS,
  INSIGHTS_ARTICLES,
  INTEGRATED_ENGINEERING_SOLUTIONS,
  PALAPA_DOMAINS,
  PALAPA_MEDIA,
  SITE_COPY,
  SOLUTION_PILLARS,
  TECHNOLOGY_CATEGORIES,
} from '../data/valnusaContent';
import {
  PALAPA_PLATFORM_URL,
  type IndustrySlug,
  type PalapaDomainId,
  type ServiceModuleId,
  type SiteLanguage,
  type SolutionId,
  type TechnologyCategoryId,
  type WorkspaceTab,
} from '../types/vtba';
import type { ProductsInitialFocus } from './ProductsCatalogView';

export type ProductsHubTab = 'overview' | 'products' | 'technologies' | 'integrated';

interface HomepageViewProps {
  siteLang: SiteLanguage;
  isAuthenticated: boolean;
  onNavigateTab: (
    tab: WorkspaceTab,
    opts?: {
      productsFocus?: ProductsInitialFocus | null;
      hubTab?: ProductsHubTab;
      technologyCategoryId?: TechnologyCategoryId;
      technologyId?: string;
      solutionId?: SolutionId | null;
      industrySlug?: IndustrySlug | null;
      articleId?: string | null;
    }
  ) => void;
  onStartPalapa?: (opts?: {
    domainId?: PalapaDomainId;
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
  onSignIn: () => void;
}

const ABOUT_SHOWCASE_IMAGE =
  '/src/assets/images/service_engineering_solutions_1795848526940.jpg';

const SOLUTION_THUMB_MEDIA: Record<SolutionId, string> = {
  'engineering-solutions': '/src/assets/images/valnusa_engineering_banner_1795835883373.jpg',
  'maintenance-reliability':
    '/src/assets/images/service_maintenance_reliability_1795848526657.jpg',
  'industrial-technology': '/src/assets/images/product_industrial_pumps_1795853988507.jpg',
  'digitalization-iiot': '/src/assets/images/service_iiot_digitalization_1795848525590.jpg',
  'automation-control': '/src/assets/images/service_technical_assistant_1795848525847.jpg',
  'business-technical-advisory':
    '/src/assets/images/service_business_advisory_1795848525118.jpg',
};

const SOLUTION_TAGLINES: Record<SolutionId, { en: string; id: string }> = {
  'engineering-solutions': {
    en: 'Design. Optimize. Deliver.',
    id: 'Rancang. Optimalkan. Eksekusi.',
  },
  'maintenance-reliability': {
    en: 'Maximize Asset Uptime.',
    id: 'Maksimalkan Ketersediaan Aset.',
  },
  'industrial-technology': {
    en: 'Advanced. Reliable.',
    id: 'Netral & Andal di Lapangan.',
  },
  'digitalization-iiot': {
    en: 'Connect. Analyze. Innovate.',
    id: 'Terhubung. Terukur. Cerdas.',
  },
  'automation-control': {
    en: 'Automate. Control. Optimize.',
    id: 'Otomatisasi & Kendali Presisi.',
  },
  'business-technical-advisory': {
    en: 'Plan. Strategize. Grow.',
    id: 'Kelayakan Teknis & Bisnis.',
  },
};

export const HomepageView: React.FC<HomepageViewProps> = ({
  siteLang,
  isAuthenticated,
  onNavigateTab,
  onSignIn,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const [palapaImgFailed, setPalapaImgFailed] = useState(false);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});
  const copy = SITE_COPY[siteLang];
  const isId = siteLang === 'id';

  const scrollToSolutions = () => {
    const el = document.getElementById('explore-services');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const featuredArticle = INSIGHTS_ARTICLES.find((a) => a.featured) || INSIGHTS_ARTICLES[0];
  const recentArticles = INSIGHTS_ARTICLES.filter((a) => a.id !== featuredArticle.id).slice(0, 3);

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      {/* ================================================================= */}
      {/* A. HERO SECTION — FULL-BLEED INDUSTRIAL PLANT + CLEAN LEFT COPY   */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-[#0D1A33] text-white">
        {!heroImgFailed && (
          <img
            src={HERO_MEDIA.src}
            alt={HERO_MEDIA.alt}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center sm:object-right opacity-80"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(13, 26, 51, 0.96) 0%, rgba(13, 26, 51, 0.90) 42%, rgba(13, 26, 51, 0.52) 74%, rgba(13, 26, 51, 0.28) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wider uppercase text-[#75D3F5]">
              <span>VALNUSA</span>
              <span aria-hidden="true">·</span>
              <span>POWERED BY EXCELLENCE</span>
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] text-white text-balance">
              Industrial Technology &amp; Engineering Solutions
            </h1>

            <p className="mt-3.5 text-base sm:text-xl font-medium text-[#75D3F5] text-balance">
              Integrated Intelligence for Industrial Excellence
            </p>

            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
              Intelligent assistance, strategic advisory, and engineering solutions for your business.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToSolutions}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold rounded-full bg-[#1686C8] text-white hover:bg-[#1272AC] shadow-sm transition-colors whitespace-nowrap"
              >
                {copy.hero.primaryCtaServices}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold rounded-full border border-white/40 bg-[#0D1A33]/65 backdrop-blur-sm text-white hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                <span>{copy.hero.primaryCtaPalapa}</span>
                <ArrowUpRight className="w-4 h-4 text-[#75D3F5]" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* B. ABOUT VALNUSA — 2-COLUMN EDITORIAL + INDUSTRIAL SHOWCASE       */}
      {/* ================================================================= */}
      <section className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                <span className="w-6 h-0.5 bg-[#1686C8] dark:bg-[#38BDF8]" aria-hidden="true" />
                <span>{isId ? 'Tentang VALNUSA' : 'About VALNUSA'}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101E3A] dark:text-white leading-snug text-balance">
                Advancing Technology. Developing People. Building Nation.
              </h2>

              <p className="text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
                {copy.sections.aboutDesc}
              </p>

              <div className="text-xs font-semibold text-[#101E3A] dark:text-slate-200">
                Values of Nusantara &middot;{' '}
                <span className="text-[#1686C8] dark:text-[#38BDF8]">
                  Think Big. Start Small. Build to Last.
                </span>
              </div>

              <div className="pt-2 grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5 pt-2">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Settings2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Keunggulan Rekayasa' : 'Engineering Excellence'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Inovasi Teknologi' : 'Technology Innovation'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Handshake className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Kemitraan Strategis' : 'Strategic Partnership'}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('about')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[36px]"
                >
                  {isId ? 'Pelajari Tentang VALNUSA' : 'Explore About Us'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => onNavigateTab('products', { hubTab: 'overview', productsFocus: null })}
                className="group relative block w-full text-left aspect-video rounded-xl overflow-hidden border border-[#DCE4EE] dark:border-slate-700 bg-[#101E3A] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8]"
              >
                {!aboutImgFailed ? (
                  <img
                    src={ABOUT_SHOWCASE_IMAGE}
                    alt={
                      isId
                        ? 'Sistem perpipaan dan pompa proses industri terintegrasi VALNUSA'
                        : 'VALNUSA industrial pump skid and process piping facility'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setAboutImgFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-xs text-[#75D3F5]">
                    VALNUSA · Industrial Technology &amp; Engineering Solutions
                  </div>
                )}
                <div
                  className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#101E3A]/90 via-[#101E3A]/45 to-transparent flex items-end justify-between gap-3"
                  aria-hidden="true"
                >
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#75D3F5]">
                      VALNUSA ECOSYSTEM
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      {isId
                        ? 'Produk, Teknologi & Solusi Rekayasa Terpadu'
                        : 'Industrial Equipment, Technology & Engineering Systems'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-[#1686C8] px-3 py-1.5 rounded-lg shrink-0 group-hover:bg-[#1272AC] transition-colors">
                    {isId ? 'Jelajahi' : 'Explore'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* C. CORE SOLUTIONS SHOWCASE (6 HORIZONTAL THUMBNAIL CARDS 3×2)     */}
      {/* ================================================================= */}
      <section
        id="explore-services"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
              <span className="w-6 h-0.5 bg-[#1686C8] dark:bg-[#38BDF8]" aria-hidden="true" />
              <span>{isId ? 'Solusi Kami' : 'Our Solutions'}</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101E3A] dark:text-white text-balance">
              {copy.sections.solutionsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {copy.sections.solutionsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('solutions', { solutionId: null })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto min-h-[40px]"
          >
            {copy.sections.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SOLUTION_PILLARS.map((pillar) => {
            const thumbSrc = SOLUTION_THUMB_MEDIA[pillar.id] || pillar.bannerSrc;
            const thumbFailed = Boolean(failedThumbIds[pillar.id]);
            const tagline = SOLUTION_TAGLINES[pillar.id]?.[siteLang] || pillar.summary[siteLang];

            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => onNavigateTab('solutions', { solutionId: pillar.id })}
                className="group text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-2.5 flex items-center gap-3.5 hover:border-[#1686C8] dark:hover:border-[#38BDF8] hover:shadow-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] min-h-[96px]"
              >
                <div className="w-28 sm:w-32 h-20 rounded-lg overflow-hidden shrink-0 bg-[#101E3A] relative">
                  {!thumbFailed ? (
                    <img
                      src={thumbSrc}
                      alt={pillar.title[siteLang]}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedThumbIds((prev) => ({ ...prev, [pillar.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-mono font-bold text-[#75D3F5]">
                      {pillar.indexLabel}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 py-1">
                  <div className="font-display text-sm sm:text-[15px] font-bold text-[#101E3A] dark:text-white leading-snug group-hover:text-[#1686C8] dark:group-hover:text-[#38BDF8] transition-colors">
                    {pillar.indexLabel}. {pillar.title[siteLang]}
                  </div>
                  <div className="mt-1 text-xs text-[#526477] dark:text-slate-400 leading-snug line-clamp-2">
                    {tagline}
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mr-1 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* D. MEET PALAPA — SEPARATE AI PLATFORM (mr-palapa.ai.studio)       */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="relative bg-[#101E3A] text-white rounded-2xl overflow-hidden border border-[#1E335A] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Atmospheric Left Core Visual */}
            <div className="lg:col-span-4 relative h-40 lg:h-full min-h-[168px] bg-[#0B162C]">
              {!palapaImgFailed ? (
                <img
                  src={PALAPA_MEDIA.src}
                  alt={PALAPA_MEDIA.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setPalapaImgFailed(true)}
                  className="w-full h-full object-cover opacity-90"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-xs text-[#75D3F5]">
                  PALAPA — Mr. Palapa (mr-palapa.ai.studio)
                </div>
              )}
              <div
                className="hidden lg:block absolute inset-y-0 right-0 w-24"
                style={{
                  background: 'linear-gradient(90deg, rgba(16, 30, 58, 0) 0%, #101E3A 100%)',
                }}
                aria-hidden="true"
              />
            </div>

            {/* Center Narrative + White Pill CTA -> https://mr-palapa.ai.studio */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1.5 max-w-xl">
                  <div className="text-[11px] font-semibold tracking-wider uppercase text-[#75D3F5]">
                    PALAPA · MR. PALAPA · MR-PALAPA.AI.STUDIO
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {copy.sections.gatewayTitle}
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#75D3F5]">
                    {isId
                      ? 'VALNUSA -> PALAPA -> PALAPA Mobile App (Mr. Palapa) · Platform AI Terpisah.'
                      : 'VALNUSA -> PALAPA -> PALAPA Mobile App (Mr. Palapa) · Independent AI Platform.'}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {copy.sections.gatewayDesc}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <a
                    href={PALAPA_PLATFORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold rounded-full bg-white text-[#101E3A] hover:bg-[#EAF4FB] transition-colors whitespace-nowrap"
                  >
                    {isId ? 'Buka PALAPA' : 'Open PALAPA'}
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href={PALAPA_PLATFORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={copy.nav.consultation}
                    title="https://mr-palapa.ai.studio"
                    className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* 6 Unified PALAPA Domains Quick Links -> mr-palapa.ai.studio */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {PALAPA_DOMAINS.map((dom) => (
                  <a
                    key={dom.id}
                    href={PALAPA_PLATFORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors min-h-[44px] block"
                  >
                    <div className="font-mono text-[10px] text-[#38BDF8]">{dom.code}</div>
                    <div className="text-[11px] font-semibold text-white truncate">
                      {dom.shortTitle[siteLang]}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* E. INDUSTRIES WE SERVE (8 DEDICATED SECTORS)                      */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <Factory className="w-4 h-4" />
                <span>{copy.nav.industries}</span>
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#101E3A] dark:text-white">
                {copy.sections.industriesTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {copy.sections.industriesDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('industries', { industrySlug: null })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto min-h-[40px]"
            >
              {copy.sections.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {INDUSTRY_DETAILS.map((sector) => (
              <button
                key={sector.slug}
                type="button"
                onClick={() => onNavigateTab('industries', { industrySlug: sector.slug })}
                className="text-left p-4 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors flex flex-col justify-between min-h-[96px]"
              >
                <div>
                  <div className="text-sm font-bold text-[#101E3A] dark:text-white leading-snug">
                    {sector.name[siteLang]}
                  </div>
                  <p className="mt-1 text-[11px] text-[#526477] dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {sector.tagline[siteLang]}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                  {isId ? 'Detail Sektor' : 'Explore Sector'}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* F. PRODUCTS & TECHNOLOGIES (3-PILLAR ARCHITECTURAL SEPARATION)    */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <Package className="w-4 h-4" />
              <span>{copy.nav.productsAndTech}</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#101E3A] dark:text-white">
              {copy.sections.productsTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300 max-w-3xl">
              {copy.sections.productsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('products', { hubTab: 'overview', productsFocus: null })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto"
          >
            {copy.sections.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Pillar A: Industrial Products */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                  A · INDUSTRIAL PRODUCTS
                </span>
                <Package className="w-4 h-4 text-[#1686C8]" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Katalog Peralatan & Komponen' : 'Industrial Equipment & Components'}
              </h3>
              <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? '9 kategori dan 48 lini peralatan: Pompa, Kompresor, Heat Exchanger, Valve Industri & Kontrol, PSV, Instrumen, serta Filtrasi.'
                  : '9 categories and 48 product lines across Rotating Equipment, Valves & Safety, Heat Exchangers, Instrumentation, and Conditioning.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigateTab('products', {
                  hubTab: 'products',
                  productsFocus: { section: 'individual' },
                })
              }
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start min-h-[36px]"
            >
              {isId ? 'Jelajahi Produk Industri' : 'Explore Industrial Products'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pillar B: Industrial Technologies */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                  B · INDUSTRIAL TECHNOLOGIES
                </span>
                <Cpu className="w-4 h-4 text-[#1686C8]" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Teknologi Pemantauan, AI & Otomasi' : 'Monitoring, Predictive AI & Smart Automation'}
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-[#526477] dark:text-slate-300">
                {TECHNOLOGY_CATEGORIES.map((tc) => (
                  <li key={tc.id} className="flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                    <span>{tc.name[siteLang]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('products', { hubTab: 'technologies' })}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start min-h-[36px]"
            >
              {isId ? 'Jelajahi Teknologi Industri' : 'Explore Industrial Technologies'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pillar C: Integrated Engineering Solutions */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                  C · INTEGRATED SOLUTIONS
                </span>
                <Layers className="w-4 h-4 text-[#1686C8]" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Solusi Rekayasa & Paket Skid Terpadu' : 'Integrated Engineering & Skid Packages'}
              </h3>
              <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? `${INTEGRATED_ENGINEERING_SOLUTIONS.length} solusi gabungan produk + teknologi serta 18 sistem skid dengan 4-Layer Skid Workbench.`
                  : `${INTEGRATED_ENGINEERING_SOLUTIONS.length} engineered Product + Technology bridge solutions plus 18 skid packages & 4-Layer Workbench.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigateTab('products', {
                  hubTab: 'integrated',
                  productsFocus: { section: 'systems' },
                })
              }
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start min-h-[36px]"
            >
              {isId ? 'Jelajahi Solusi Terintegrasi' : 'Explore Integrated Solutions'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* G. KNOWLEDGE CENTER PREVIEW (FEATURED + RECENT ARTICLES)          */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <BookOpen className="w-4 h-4" />
              <span>{copy.nav.knowledgeCenter}</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#101E3A] dark:text-white">
              {copy.sections.insightsTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
              {copy.sections.insightsDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('insights', { articleId: null })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto"
          >
            {copy.sections.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Featured Article */}
          <article className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                {featuredArticle.category[siteLang]} · {featuredArticle.readTime}
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white leading-snug">
                {featuredArticle.title[siteLang]}
              </h3>
              <p className="mt-2.5 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                {featuredArticle.summary[siteLang]}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('insights', { articleId: featuredArticle.id })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                {isId ? 'Baca Artikel' : 'Read Article'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
              >
                {copy.sections.talkToPalapa}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>

          {/* 3 Recent Articles */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recentArticles.map((art) => (
              <article
                key={art.id}
                className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                    {art.category[siteLang]}
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-bold text-[#101E3A] dark:text-white leading-snug">
                    {art.title[siteLang]}
                  </h3>
                  <p className="mt-2 text-xs text-[#526477] dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {art.summary[siteLang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('insights', { articleId: art.id })}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
                >
                  {isId ? 'Baca' : 'Read'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* H. VALNUSA WORKSPACE ENTRY & CONTACT / PARTNERSHIP CTA            */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-5">
        {/* VALNUSA Workspace Gateway Strip */}
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                VALNUSA WORKSPACE
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Ruang Kerja Digital untuk Insinyur & Pengambil Keputusan'
                  : 'Unified Engineering & Advisory Workspace'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {isId
                  ? 'Kelola sesi Mr. Palapa (PALAPA), kalkulator teknik & ROI, proyek tersimpan, dokumen, serta Studio Laporan PDF dalam satu portal terautentikasi.'
                  : 'Access Mr. Palapa (PALAPA) consultations, deterministic equipment & ROI calculators, saved projects, engineering documents, and formal PDF reporting.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onNavigateTab('digital-workspace')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors whitespace-nowrap"
                >
                  {copy.sections.openWorkspace}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap"
                >
                  {isId ? 'Masuk ke VALNUSA Workspace' : 'Login to VALNUSA Workspace'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('calculators')}
              className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <Calculator className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#101E3A] dark:text-white">
                  {copy.sections.openWorkbench}
                </div>
                <p className="mt-1 text-[11px] text-[#526477] dark:text-slate-400 leading-relaxed">
                  {isId
                    ? 'Pompa, Kompresor, Control Valve, PSV, Heat Exchanger, Beban Skid & ROI/TCO.'
                    : 'Pumps, Compressors, Control Valves, PSV, Heat Exchangers, Skid Load & ROI/TCO.'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <FileText className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#101E3A] dark:text-white">
                  {copy.sections.openReports}
                </div>
                <p className="mt-1 text-[11px] text-[#526477] dark:text-slate-400 leading-relaxed">
                  {isId
                    ? 'Susun laporan PDF putih bersih berstandar internasional & kirim via email.'
                    : 'Generate clean white international-standard PDF reports & SMTP email delivery.'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('cases')}
              className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <FolderKanban className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#101E3A] dark:text-white">
                  {copy.sections.openConsultations}
                </div>
                <p className="mt-1 text-[11px] text-[#526477] dark:text-slate-400 leading-relaxed">
                  {isId
                    ? 'Buka kembali riwayat sesi konsultasi PALAPA dan kalkulasi tersimpan.'
                    : 'Reopen saved PALAPA consultation threads and engineering calculation cases.'}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Contact & Partnership CTA */}
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <Mail className="w-4 h-4" />
              <span>valnusa.solutions@gmail.com</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
              {copy.sections.contactTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {copy.sections.contactDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors whitespace-nowrap"
            >
              {copy.nav.contactPartnership}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8] transition-colors whitespace-nowrap"
            >
              {copy.sections.talkToPalapa}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
