import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  ChevronRight,
  Compass,
  Cpu,
  Factory,
  FileSearch,
  FileText,
  FolderKanban,
  Handshake,
  Layers,
  Lightbulb,
  Mail,
  Package,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { INDIVIDUAL_CATEGORIES } from '../data/productsCatalog';
import {
  HERO_MEDIA,
  INDUSTRY_DETAILS,
  INSIGHTS_ARTICLES,
  PALAPA_MEDIA,
  SITE_COPY,
  SOLUTION_PILLARS,
  TECHNOLOGY_CATEGORIES,
} from '../data/valnusaContent';
import {
  INDUSTRY_VERTICALS,
  PALAPA_PLATFORM_URL,
  SERVICE_MODULES,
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

const PRODUCTS_SHOWCASE_IMAGE =
  '/src/assets/images/product_industrial_pumps_1795853988507.jpg';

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
    en: 'Vendor-Neutral & Field Proven.',
    id: 'Netral Merek & Andal.',
  },
  'digitalization-iiot': {
    en: 'Connect. Analyze. Act Early.',
    id: 'Terhubung. Terukur. Cerdas.',
  },
  'automation-control': {
    en: 'Automate. Control. Stabilize.',
    id: 'Otomatisasi & Kendali Presisi.',
  },
  'business-technical-advisory': {
    en: 'Feasibility, CAPEX & TCO Rigor.',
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
  const [productsImgFailed, setProductsImgFailed] = useState(false);
  const [palapaImgFailed, setPalapaImgFailed] = useState(false);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  // Section 10: Quick Contact & Inquiry Form state
  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickIndustry, setQuickIndustry] = useState<string>(INDUSTRY_VERTICALS[0]);
  const [quickTopic, setQuickTopic] = useState('Maintenance & Reliability Inquiry');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickFeedback, setQuickFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const copy = SITE_COPY[siteLang];
  const isId = siteLang === 'id';

  const featuredInsight =
    INSIGHTS_ARTICLES.find((a) => a.featured && a.categoryId !== 'research-case-studies') ||
    INSIGHTS_ARTICLES[0];
  const caseMethodology =
    INSIGHTS_ARTICLES.find((a) => a.categoryId === 'research-case-studies') ||
    INSIGHTS_ARTICLES[INSIGHTS_ARTICLES.length - 1];

  const handleQuickInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickSubmitting(true);
    setQuickFeedback(null);
    try {
      const resp = await fetch('/api/contact/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: quickName,
          email: quickEmail,
          industry: quickIndustry,
          topic: quickTopic,
          message: quickMessage,
        }),
      });
      const data = (await resp.json()) as { sent?: boolean; error?: string };
      if (data.sent) {
        setQuickFeedback({
          ok: true,
          text: isId
            ? 'Pesan Anda telah dikirim ke valnusa.solutions@gmail.com.'
            : 'Inquiry delivered to valnusa.solutions@gmail.com.',
        });
        setQuickMessage('');
      } else {
        setQuickFeedback({
          ok: false,
          text:
            data.error ||
            (isId
              ? 'Server email SMTP_PASS belum aktif. Kirim email langsung ke valnusa.solutions@gmail.com atau buka halaman Kontak Lengkap.'
              : 'SMTP_PASS is not configured on the server. Please email valnusa.solutions@gmail.com directly or open the full Contact page.'),
        });
      }
    } catch {
      setQuickFeedback({
        ok: false,
        text: isId
          ? 'Koneksi terputus. Masukan Anda tetap tersimpan—silakan coba kembali.'
          : 'Network unavailable. Your message inputs are preserved.',
      });
    } finally {
      setQuickSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      {/* ================================================================= */}
      {/* SECTION 2: HERO SECTION                                           */}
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
              'linear-gradient(96deg, rgba(13, 26, 51, 0.96) 0%, rgba(13, 26, 51, 0.90) 44%, rgba(13, 26, 51, 0.54) 76%, rgba(13, 26, 51, 0.30) 100%)',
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
              Industrial Maintenance &amp; Reliability Solutions
            </h1>

            <p className="mt-3.5 text-base sm:text-xl font-medium text-[#75D3F5] text-balance">
              {isId
                ? 'Meningkatkan keandalan peralatan, kinerja pemeliharaan, dan integritas aset industri.'
                : 'Improving equipment reliability, maintenance performance, and operational efficiency.'}
            </p>

            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
              {isId
                ? 'Menyatukan keahlian rekayasa, diagnostik pemeliharaan, peralatan industri netral merek, digitalisasi IIoT, dan asistensi Mr. Palapa.'
                : 'Engineering expertise, asset reliability frameworks, industrial equipment, IIoT condition monitoring, and Mr. Palapa technical assistance.'}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('solutions', { solutionId: null })}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap"
              >
                <span>{copy.hero.primaryCtaSolutions}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigateTab('products', {
                    hubTab: 'products',
                    productsFocus: { section: 'individual' },
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold rounded-lg border border-white/35 bg-[#0D1A33]/75 text-white hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <Package className="w-4 h-4 text-[#75D3F5]" />
                <span>{copy.hero.primaryCtaProducts}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('contact')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4 text-[#75D3F5]" />
                <span>{copy.hero.primaryCtaContact}</span>
              </button>
            </div>
          </div>

          {/* Grounded Capability Focus Strip (non-fabricated structural pillars) */}
          <div className="mt-10 pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl text-xs">
            <div className="flex items-center gap-2.5 text-slate-200">
              <Wrench className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="font-medium">
                {isId ? 'Solusi Pemeliharaan' : 'Maintenance Solutions'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-200">
              <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="font-medium">
                {isId ? 'Keandalan Aset' : 'Asset Reliability'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Cpu className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="font-medium">
                {isId ? 'Digitalisasi & IIoT' : 'IIoT & Condition Monitoring'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-200">
              <Compass className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="font-medium">
                {isId ? 'Dukungan Rekayasa' : 'Engineering Support'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: ABOUT VALNUSA                                          */}
      {/* ================================================================= */}
      <section className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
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
                Values of Nusantara <span aria-hidden="true">·</span>{' '}
                <span className="text-[#1686C8] dark:text-[#38BDF8]">
                  Think Big. Start Small. Build to Last.
                </span>
              </div>

              <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Settings2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Keunggulan Rekayasa' : 'Engineering Excellence'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Inovasi Teknologi' : 'Technology Innovation'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Handshake className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-[#101E3A] dark:text-white leading-tight">
                    {isId ? 'Kemitraan Strategis' : 'Strategic Partnership'}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('about')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[36px]"
                >
                  {isId ? 'Pelajari Profil VALNUSA' : 'Explore About VALNUSA'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => onNavigateTab('about')}
                className="group relative block w-full h-full min-h-[260px] text-left rounded-xl overflow-hidden border border-[#DCE4EE] dark:border-slate-700 bg-[#101E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8]"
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
                    VALNUSA · Industrial Maintenance &amp; Reliability Solutions
                  </div>
                )}
                <div
                  className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#101E3A]/95 via-[#101E3A]/55 to-transparent flex items-end justify-between gap-3"
                  aria-hidden="true"
                >
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#75D3F5]">
                      VALUES OF NUSANTARA
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {isId
                        ? 'Profil Perusahaan, Filosofi & Pilar Ekosistem'
                        : 'Corporate Identity, Philosophy & Engineering Architecture'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-[#1686C8] px-3 py-1.5 rounded-lg shrink-0 group-hover:bg-[#1272AC] transition-colors">
                    {isId ? 'Profil' : 'Read More'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 4: SOLUTIONS (6 CORE PILLARS 3×2)                         */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
              <span className="w-6 h-0.5 bg-[#1686C8] dark:bg-[#38BDF8]" aria-hidden="true" />
              <span>{copy.nav.solutions}</span>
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
                className="group text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-2.5 flex items-center gap-3.5 hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] min-h-[96px]"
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
      {/* SECTION 5: PRODUCTS (EQUIPMENT & INTEGRATED SKID SYSTEMS)         */}
      {/* ================================================================= */}
      <section className="bg-white dark:bg-slate-900 border-y border-[#DCE4EE] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                <span className="w-6 h-0.5 bg-[#1686C8] dark:bg-[#38BDF8]" aria-hidden="true" />
                <span>{copy.nav.products}</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white text-balance">
                {copy.sections.productsTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                {copy.sections.productsDesc}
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
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto min-h-[40px]"
            >
              {isId ? 'Buka Katalog Produk' : 'Browse Full Catalog'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Visual Featured Equipment Card */}
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#DCE4EE] dark:border-slate-800 bg-[#101E3A] text-white flex flex-col justify-between">
              <div className="relative h-48 sm:h-56 overflow-hidden bg-[#0B162C]">
                {!productsImgFailed ? (
                  <img
                    src={PRODUCTS_SHOWCASE_IMAGE}
                    alt={
                      isId
                        ? 'Katalog pompa sentrifugal dan paket skid industri VALNUSA'
                        : 'Industrial centrifugal pumps and process equipment catalog'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setProductsImgFailed(true)}
                    className="w-full h-full object-cover opacity-90"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-xs text-[#75D3F5]">
                    VALNUSA Industrial Equipment Catalog
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#101E3A] via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-[#38BDF8]">
                    VENDOR-NEUTRAL HARDWARE &amp; SKIDS
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {isId
                      ? '9 Kategori Peralatan & Workbench Skid 4-Lapisan'
                      : '9 Equipment Categories & 4-Layer Skid Workbench'}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isId
                      ? 'Setiap produk dilengkapi standar API/ASME/ISO/IEC, antarmuka mekanikal & kontrol, serta formulir RFQ komersial.'
                      : 'Every product line specifies applicable API/ASME/ISO/IEC standards, piping & control interfaces, and commercial RFQ support.'}
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab('products', {
                        hubTab: 'products',
                        productsFocus: { section: 'individual' },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                  >
                    <Package className="w-3.5 h-3.5" />
                    {isId ? '48 Produk Industri' : '48 Product Lines'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab('products', {
                        hubTab: 'integrated',
                        productsFocus: { section: 'skid-builder' },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/15 transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
                    {isId ? '18 Sistem Skid' : '18 Skid Packages'}
                  </button>
                </div>
              </div>
            </div>

            {/* 9 Equipment Category Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {INDIVIDUAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onNavigateTab('products', {
                      hubTab: 'products',
                      productsFocus: { individualCategoryId: cat.id },
                    })
                  }
                  className="text-left rounded-xl border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 p-4 hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors flex flex-col justify-between min-h-[104px]"
                >
                  <div>
                    <div className="font-display text-sm font-bold text-[#101E3A] dark:text-white leading-snug">
                      {cat.name[siteLang]}
                    </div>
                    <p className="mt-1 text-[11px] text-[#526477] dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {cat.description[siteLang]}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                    {isId ? 'Jelajahi Kategori' : 'View Equipment'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 6: SERVICES (5 CORE SERVICE MODULES)                      */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
              <span className="w-6 h-0.5 bg-[#1686C8] dark:bg-[#38BDF8]" aria-hidden="true" />
              <span>{copy.nav.services}</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white text-balance">
              {copy.sections.servicesTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {copy.sections.servicesDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('services')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto min-h-[40px]"
          >
            {copy.sections.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICE_MODULES.map((svc, idx) => (
            <div
              key={svc.id}
              className={`bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between ${
                idx === 0 ? 'lg:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#526477] dark:text-slate-400">
                  <span className="font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                    0{idx + 1}. {svc.shortTitle}
                  </span>
                  <span>{svc.scope.length} {isId ? 'ruang lingkup' : 'capabilities'}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                  {svc.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {svc.description}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#526477] dark:text-slate-400">
                  {svc.scope.slice(0, idx === 0 ? 4 : 3).map((item) => (
                    <span key={item}>· {item}</span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('services')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {copy.sections.exploreService}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#1686C8]" />
                  <span>PALAPA</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 7: INDUSTRIES WE SERVE (8 STRATEGIC SECTORS 4×2)          */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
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
                className="text-left p-4 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] dark:hover:border-[#38BDF8] transition-colors flex flex-col justify-between min-h-[100px]"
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
      {/* SECTION 8: PROJECTS (VERIFIED REFERENCES & 4-STAGE EXECUTION)     */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="bg-[#101E3A] text-white rounded-2xl p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                {copy.nav.projects} · THINK BIG. START SMALL. BUILD TO LAST.
              </div>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white text-balance">
                {copy.sections.projectsTitle}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {copy.sections.projectsDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap self-start"
            >
              {isId ? 'Lihat Halaman Proyek' : 'Explore Projects Framework'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                step: '01',
                title: isId ? 'Diagnostik & Scoping' : 'Diagnostic & Scoping',
                desc: isId
                  ? 'Validasi gejala, kekritisan aset, dan parameter ukur lapangan.'
                  : 'Baseline asset criticality, symptom separation, and site measurements.',
              },
              {
                step: '02',
                title: isId ? 'Desain & Sizing' : 'Equipment & System Design',
                desc: isId
                  ? 'Seleksi netral merek dan analisis CAPEX/OPEX/TCO.'
                  : 'Vendor-neutral sizing, 4-layer skid engineering, and ROI models.',
              },
              {
                step: '03',
                title: isId ? 'Implementasi Pilot' : 'Pilot Integration',
                desc: isId
                  ? 'Pemasangan sensor CBM, perbaikan mekanikal, dan integrasi aman OT.'
                  : 'Phased reliability upgrades, CBM deployment, and OT-safe telemetry.',
              },
              {
                step: '04',
                title: isId ? 'Komisioning & Handover' : 'Commissioning & Support',
                desc: isId
                  ? 'Verifikasi kinerja aktual dan dokumentasi di VALNUSA Workspace.'
                  : 'Performance verification, SOP formalization, and PDF deliverables.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-1.5"
              >
                <div className="font-mono text-xs font-bold text-[#38BDF8]">PHASE {item.step}</div>
                <div className="font-display text-sm font-bold text-white">{item.title}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-300 pt-1">
            <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
            <span>
              {isId
                ? 'VALNUSA hanya menerbitkan referensi proyek klien yang telah diverifikasi dan disetujui—tanpa klaim metrik atau logo klien fiktif.'
                : 'VALNUSA publishes only verified, client-authorized project references—zero fabricated logos, percentages, or mock case metrics.'}
            </span>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 9: RESOURCES (TECHNOLOGIES / INSIGHTS / CASE STUDIES)     */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <BookOpen className="w-4 h-4" />
              <span>{copy.nav.resourcesNav}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white text-balance">
              {copy.sections.resourcesTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300 max-w-3xl">
              {copy.sections.resourcesDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('resources')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start sm:self-auto min-h-[40px]"
          >
            {isId ? 'Buka Semua Sumber Daya' : 'Explore All Resources'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3 Exact Resources Cards matching Resources Sub-Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 1. Technologies */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <span>01 · TECHNOLOGIES</span>
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {copy.sections.technologiesTitle}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-[#526477] dark:text-slate-300">
                {TECHNOLOGY_CATEGORIES.map((tc) => (
                  <li key={tc.id}>· {tc.name[siteLang]}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('technologies')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
            >
              {isId ? 'Jelajahi Teknologi' : 'Explore Technologies'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2. Insights */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <span>02 · INSIGHTS</span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {featuredInsight.title[siteLang]}
              </h3>
              <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 line-clamp-3 leading-relaxed">
                {featuredInsight.summary[siteLang]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('insights', { articleId: featuredInsight.id })}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
            >
              {isId ? 'Baca Wawasan Teknis' : 'Read Technical Insights'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3. Case Studies */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <span>03 · CASE STUDIES</span>
                <FileSearch className="w-4 h-4" />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {caseMethodology.title[siteLang]}
              </h3>
              <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 line-clamp-3 leading-relaxed">
                {caseMethodology.summary[siteLang]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('case-studies')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
            >
              {isId ? 'Buka Studi Kasus' : 'Open Case Studies'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Independent PALAPA Platform & VALNUSA Workspace Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 bg-[#101E3A] text-white rounded-xl overflow-hidden border border-[#1E335A] flex flex-col sm:flex-row">
            <div className="sm:w-44 relative bg-[#0B162C] shrink-0 flex items-end justify-center overflow-hidden min-h-[150px]">
              {!palapaImgFailed && (
                <img
                  src={PALAPA_MEDIA.src}
                  alt={PALAPA_MEDIA.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setPalapaImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover opacity-45"
                />
              )}
              <img
                src="/assets/aistudio/mr-palapa-welcome.png"
                alt="Mr. Palapa — AI Industrial Assistant"
                referrerPolicy="no-referrer"
                className="relative z-10 h-36 w-auto object-contain object-bottom pt-2"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                  PALAPA · MR-PALAPA.AI.STUDIO
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  {copy.sections.gatewayTitle}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  {copy.sections.gatewayDesc}
                </p>
              </div>
              <div>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-white text-[#101E3A] hover:bg-[#EAF4FB] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1686C8]" />
                  <span>{isId ? 'Buka Platform PALAPA' : 'Launch PALAPA Platform'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                  VALNUSA DIGITAL WORKSPACE
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Kalkulator Teknik, ROI & Studio Laporan PDF' : 'Calculators, Asset Workspace & PDF Studio'}
                </h3>
              </div>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onNavigateTab('digital-workspace')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors shrink-0 self-start"
                >
                  {copy.sections.openWorkspace}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors shrink-0 self-start"
                >
                  {isId ? 'Masuk Workspace' : 'Login Workspace'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('calculators')}
                className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-3 text-xs font-semibold text-[#101E3A] dark:text-white flex items-center gap-2"
              >
                <Calculator className="w-4 h-4 text-[#1686C8] shrink-0" />
                <span className="truncate">{isId ? '7 Kalkulator' : '7 Calculators'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-3 text-xs font-semibold text-[#101E3A] dark:text-white flex items-center gap-2"
              >
                <FileText className="w-4 h-4 text-[#1686C8] shrink-0" />
                <span className="truncate">{isId ? 'Laporan PDF' : 'PDF Reports'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('cases')}
                className="text-left rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC] dark:bg-slate-950 hover:border-[#1686C8] p-3 text-xs font-semibold text-[#101E3A] dark:text-white flex items-center gap-2"
              >
                <FolderKanban className="w-4 h-4 text-[#1686C8] shrink-0" />
                <span className="truncate">{isId ? 'Riwayat Sesi' : 'Saved Cases'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 10: CONTACT & INQUIRY                                     */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <Mail className="w-4 h-4" />
              <span>valnusa.solutions@gmail.com</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#101E3A] dark:text-white text-balance">
              {copy.sections.contactTitle}
            </h2>
            <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {copy.sections.contactDesc}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('contact')}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-white hover:border-[#1686C8]"
              >
                {isId ? 'Buka Formulir Kontak & RFQ Lengkap' : 'Open Full Contact & RFQ Page'}
                <ArrowRight className="w-3.5 h-3.5 text-[#1686C8]" />
              </button>
            </div>
          </div>

          <form onSubmit={handleQuickInquirySubmit} className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder={isId ? 'Nama Lengkap *' : 'Full Name *'}
                aria-label={isId ? 'Nama Lengkap' : 'Full Name'}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
              <input
                type="email"
                required
                value={quickEmail}
                onChange={(e) => setQuickEmail(e.target.value)}
                placeholder={isId ? 'Email Bisnis *' : 'Business Email *'}
                aria-label={isId ? 'Email Bisnis' : 'Business Email'}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
              <select
                value={quickIndustry}
                onChange={(e) => setQuickIndustry(e.target.value)}
                aria-label={isId ? 'Sektor Industri' : 'Industry Sector'}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              >
                {INDUSTRY_VERTICALS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={quickTopic}
                onChange={(e) => setQuickTopic(e.target.value)}
                placeholder={isId ? 'Topik Kebutuhan / RFQ' : 'Inquiry / RFQ Topic'}
                aria-label={isId ? 'Topik' : 'Inquiry Topic'}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>

            <textarea
              rows={3}
              required
              value={quickMessage}
              onChange={(e) => setQuickMessage(e.target.value)}
              placeholder={
                isId
                  ? 'Tuliskan kebutuhan teknik, daftar peralatan, atau topik kemitraan Anda...'
                  : 'Describe your maintenance challenge, equipment RFQ scope, or consultation topic...'
              }
              aria-label={isId ? 'Pesan Kebutuhan' : 'Inquiry Details'}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
            />

            {quickFeedback && (
              <div
                className={`p-3 rounded-lg text-xs border ${
                  quickFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
                }`}
              >
                {quickFeedback.text}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#526477] dark:text-slate-400">
                {isId ? 'Tujuan email resmi: valnusa.solutions@gmail.com' : 'Recipient: valnusa.solutions@gmail.com'}
              </span>
              <button
                type="submit"
                disabled={quickSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-50 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {quickSubmitting
                  ? isId
                    ? 'Mengirim...'
                    : 'Sending...'
                  : isId
                  ? 'Kirim Pesan'
                  : 'Send Inquiry'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
