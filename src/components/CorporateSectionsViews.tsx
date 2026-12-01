import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Factory,
  Layers,
  Mail,
  MessageSquare,
  Network,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  INDUSTRY_DETAILS,
  INSIGHTS_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  SOLUTION_PILLARS,
  TECHNOLOGIES_CATALOG,
} from '../data/valnusaContent';
import {
  INDUSTRY_VERTICALS,
  PALAPA_PLATFORM_URL,
  SERVICE_MODULES,
  type AssessmentType,
  type IndustrySlug,
  type KnowledgeCategoryId,
  type ServiceModuleId,
  type SiteLanguage,
  type SolutionId,
  type WorkspaceTab,
} from '../types/vtba';
import type { ProductsInitialFocus } from './ProductsCatalogView';
import type { ProductsHubTab } from './HomepageView';

export { ProductsView, type ProductsInitialFocus } from './ProductsCatalogView';
export { ProductsTechnologiesHub } from './ProductsTechnologiesHub';

const SERVICE_ICONS: Record<ServiceModuleId, React.ComponentType<{ className?: string }>> = {
  'technical-assistant': Wrench,
  'business-advisory': Briefcase,
  'iiot-digitalization': Network,
  'maintenance-reliability': Activity,
  'engineering-solutions': Compass,
};

interface SharedActions {
  siteLang: SiteLanguage;
  onStartConsultation: (opts?: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
  onOpenServiceDetail: (serviceId: ServiceModuleId) => void;
  onNavigateTab: (
    tab: WorkspaceTab,
    opts?: {
      calculatorType?: AssessmentType;
      productsFocus?: ProductsInitialFocus | null;
      hubTab?: ProductsHubTab;
      technologyId?: string;
      solutionId?: SolutionId | null;
      industrySlug?: IndustrySlug | null;
      articleId?: string | null;
    }
  ) => void;
}

/* ========================================================================= */
/* 1. ABOUT US VIEW                                                          */
/* ========================================================================= */
export const AboutUsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section className="bg-[#101E3A] text-white rounded-xl p-7 sm:p-10">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#38BDF8]">
            VALNUSA · VALUES OF NUSANTARA · POWERED BY EXCELLENCE
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Industrial Technology &amp; Engineering Solutions
          </h1>
          <p className="mt-2 text-base sm:text-lg font-medium text-[#75D3F5]">
            Integrated Intelligence for Industrial Excellence
          </p>
          <p className="mt-4 text-sm text-slate-200 leading-relaxed max-w-3xl">
            {isId
              ? 'VALNUSA (Values of Nusantara) adalah platform teknologi industri dan konsultasi rekayasa terpadu yang menghubungkan keahlian teknik mekanikal & proses, strategi keandalan aset, transformasi digital IIoT, serta analisis kelayakan bisnis bagi insinyur dan pimpinan industri.'
              : 'VALNUSA (Values of Nusantara) is an integrated industrial technology and engineering advisory platform uniting mechanical, electrical, instrumentation, and process intelligence with asset reliability, IIoT digitalization, and commercial feasibility.'}
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div className="p-4 rounded-lg bg-white/5 border border-white/15">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                {isId ? 'FILOSOFI KORPORAT' : 'CORPORATE PHILOSOPHY'}
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                Advancing Technology. Developing People. Building Nation.
              </div>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/15">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                {isId ? 'ARAH STRATEGIS' : 'STRATEGIC DIRECTION'}
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                Think Big. Start Small. Build to Last.
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {isId ? 'Buka PALAPA (Mr. Palapa)' : 'Open PALAPA (Mr. Palapa)'}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* Three Official Ecosystem Pillars */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Tiga Pilar Ekosistem Digital VALNUSA' : 'Three Official Digital Ecosystem Pillars'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <div className="text-xs font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">01 · VALNUSA</div>
              <h3 className="mt-2 font-display text-base font-bold text-[#101E3A] dark:text-white">
                Corporate Industrial Platform
              </h3>
              <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? 'Platform utama solusi teknik, katalog produk industri, teknologi pemantauan, dan wawasan lintas 8 sektor strategis.'
                  : 'The corporate platform presenting engineering solutions, industrial equipment catalogs, core technologies, and sector insights.'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                  02 · PALAPA (Mr. Palapa)
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-[#101E3A] dark:text-white">
                  AI Industrial Intelligence Platform
                </h3>
                <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {isId
                    ? 'Platform AI terpisah (PALAPA & PALAPA Mobile App dengan agen Mr. Palapa) yang beroperasi di mr-palapa.ai.studio lintas 6 domain kecerdasan industri.'
                    : 'Standalone AI platform (PALAPA & PALAPA Mobile App powered by Mr. Palapa) hosted at mr-palapa.ai.studio across 6 unified intelligence domains.'}
                </p>
              </div>
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
              >
                <span>mr-palapa.ai.studio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <div className="text-xs font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                03 · VALNUSA WORKSPACE
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-[#101E3A] dark:text-white">
                Integrated Engineering Workspace
              </h3>
              <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? 'Ruang kerja digital untuk proyek tersimpan, riwayat konsultasi, kalkulator teknik/ROI, dokumen, dan Studio Laporan PDF putih bersih.'
                  : 'Authenticated digital environment for saved projects, consultation history, deterministic calculators, documents, and clean white PDF reports.'}
              </p>
            </div>
          </div>
        </section>

        {/* Cross-Discipline Integrity & Approach */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Integrasi Lintas Disiplin' : 'Cross-Discipline Reasoning Chain'}
            </h2>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {isId
                ? 'Setiap analisis terstruktur dari Komponen -> Peralatan -> Proses -> Sistem Pabrik -> Kinerja Operasi -> Dampak Bisnis & ROI.'
                : 'Structured reasoning across Component -> Equipment -> Process -> System -> Plant Performance -> Business Impact.'}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Integritas Data & Objektivitas' : 'Engineering Integrity & Objectivity'}
            </h2>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {isId
                ? 'Setiap kajian membedakan fakta lapangan yang terverifikasi, asumsi, dan parameter yang belum tersedia tanpa fabrikasi data.'
                : 'Every assessment transparently separates verified field facts, explicit assumptions, and missing measurements without fabricated claims.'}
            </p>
          </div>
        </section>

        {/* Quick Links to 6 Solution Pillars */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Enam Pilar Solusi Utama' : 'Six Core Solution Pillars'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOLUTION_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                    {pillar.indexLabel}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {pillar.title[siteLang]}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                    {pillar.summary[siteLang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('solutions', { solutionId: pillar.id })}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline self-start"
                >
                  {isId ? 'Pelajari Pilar' : 'Explore Pillar'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 2. SERVICES OVERVIEW (COMPATIBILITY VIEW FOR /services ROUTE)             */
/* ========================================================================= */
export const ServicesOverviewView: React.FC<SharedActions> = ({
  siteLang,
  onOpenServiceDetail,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              VALNUSA · POWERED BY EXCELLENCE
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
              Explore Our Services
            </h1>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300">
              Intelligent assistance, strategic advisory, and engineering solutions for your business.
            </p>
          </div>
          <a
            href={PALAPA_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap self-start"
          >
            <Sparkles className="w-4 h-4" />
            {isId ? 'Buka PALAPA' : 'Open PALAPA'}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICE_MODULES.map((svc) => {
            const Icon = SERVICE_ICONS[svc.id];
            return (
              <div
                key={svc.id}
                className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#F6F9FC] dark:bg-slate-800 flex items-center justify-center text-[#1686C8] dark:text-[#38BDF8]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-[#526477] dark:text-slate-400">
                      {svc.indexLabel}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-[#101E3A] dark:text-white">
                    {svc.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300">
                    {svc.description}
                  </p>
                  <ul className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#526477] dark:text-slate-400">
                    {svc.scope.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenServiceDetail(svc.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
                  >
                    {isId ? 'Detail Layanan' : 'Explore Details'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={PALAPA_PLATFORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
                  >
                    {isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 3. SOLUTIONS VIEW (6 PILLARS + FULL DEDICATED DETAIL PAGES)               */
/* ========================================================================= */
interface SolutionsViewProps extends SharedActions {
  selectedSolutionId?: SolutionId | null;
  onSelectSolution?: (id: SolutionId | null) => void;
}

export const SolutionsView: React.FC<SolutionsViewProps> = ({
  siteLang,
  selectedSolutionId = null,
  onSelectSolution,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [internalId, setInternalId] = useState<SolutionId | null>(null);
  const activeId = selectedSolutionId !== undefined ? selectedSolutionId : internalId;
  const setActiveId = (id: SolutionId | null) => {
    if (onSelectSolution) onSelectSolution(id);
    else setInternalId(id);
  };

  const activeSolution = activeId
    ? SOLUTION_PILLARS.find((s) => s.id === activeId) || null
    : null;

  if (activeSolution) {
    return (
      <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isId ? 'Semua 6 Pilar Solusi' : 'All 6 Solution Pillars'}
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
              {SOLUTION_PILLARS.map((sol) => (
                <button
                  key={sol.id}
                  type="button"
                  onClick={() => setActiveId(sol.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                    sol.id === activeSolution.id
                      ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                      : 'bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300 hover:border-[#1686C8]'
                  }`}
                >
                  {sol.indexLabel} · {sol.title[siteLang]}
                </button>
              ))}
            </div>
          </div>

          <section className="bg-[#101E3A] text-white rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                VALNUSA SOLUTIONS · {activeSolution.category[siteLang]}
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                {activeSolution.title[siteLang]}
              </h1>
              <p className="text-sm sm:text-base text-[#75D3F5]">{activeSolution.summary[siteLang]}</p>
              <p className="text-sm text-slate-200 leading-relaxed">
                {activeSolution.overview[siteLang]}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  {isId ? 'Buka PALAPA (Mr. Palapa)' : 'Open PALAPA (Mr. Palapa)'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigateTab('products', { hubTab: 'integrated' })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/15 transition-colors"
                >
                  {isId ? 'Lihat Produk & Teknologi Terkait' : 'View Related Products & Tech'}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 relative min-h-[220px] bg-[#0B162C]">
              <img
                src={activeSolution.bannerSrc}
                alt={activeSolution.title[siteLang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-90"
              />
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Tantangan Industri yang Ditangani' : 'Industrial Challenges Addressed'}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                {activeSolution.challenges[siteLang].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Pendekatan Rekayasa & Metodologi' : 'Engineering Approach'}
              </h2>
              <ol className="mt-3 space-y-2.5 text-sm text-[#526477] dark:text-slate-300">
                {activeSolution.approach[siteLang].map((step, i) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#1686C8] dark:text-[#38BDF8] mt-0.5">
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Kapabilitas Inti' : 'Core Capabilities'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeSolution.capabilities[siteLang].map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1686C8] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Produk Industri Relevan' : 'Relevant Products'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeSolution.relevantProducts[siteLang].map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Teknologi Pendukung' : 'Applicable Technologies'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeSolution.applicableTechnologies[siteLang].map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Nilai Bisnis & Aplikasi' : 'Business Value & Impact'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeSolution.businessValue[siteLang].map((bv) => (
                  <li key={bv} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1686C8] shrink-0 mt-0.5" />
                    <span>{bv}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
            <Layers className="w-4 h-4" />
            <span>VALNUSA SOLUTIONS · 6 CORE PILLARS</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Solusi Rekayasa & Teknologi Terpadu' : 'Integrated Industrial Solutions'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Pilih pilar solusi di bawah untuk melihat lingkup lengkap, teknologi terkait, produk relevan, dan nilai bisnis.'
              : 'Select any solution pillar below to view its challenges, engineering approach, relevant products, applicable technologies, and business value.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SOLUTION_PILLARS.map((sol) => (
            <div
              key={sol.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="text-xs font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                  {sol.category[siteLang]}
                </div>
                <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                  {sol.title[siteLang]}
                </h2>
                <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {sol.overview[siteLang]}
                </p>
                <ul className="pt-2 space-y-1 text-xs text-[#526477] dark:text-slate-400">
                  {sol.capabilities[siteLang].slice(0, 3).map((cap) => (
                    <li key={cap} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveId(sol.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Buka Detail Solusi' : 'View Solution Details'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                >
                  {isId ? 'Konsultasi di PALAPA' : 'Consult in PALAPA'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 4. INDUSTRIES VIEW (8 SECTORS + DEDICATED INDUSTRY DETAIL PAGES)          */
/* ========================================================================= */
interface IndustriesViewProps extends SharedActions {
  selectedIndustrySlug?: IndustrySlug | null;
  onSelectIndustry?: (slug: IndustrySlug | null) => void;
}

export const IndustriesView: React.FC<IndustriesViewProps> = ({
  siteLang,
  selectedIndustrySlug = null,
  onSelectIndustry,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [internalSlug, setInternalSlug] = useState<IndustrySlug | null>(null);
  const activeSlug = selectedIndustrySlug !== undefined ? selectedIndustrySlug : internalSlug;
  const setActiveSlug = (slug: IndustrySlug | null) => {
    if (onSelectIndustry) onSelectIndustry(slug);
    else setInternalSlug(slug);
  };

  const activeIndustry = activeSlug
    ? INDUSTRY_DETAILS.find((i) => i.slug === activeSlug) || null
    : null;

  if (activeIndustry) {
    return (
      <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveSlug(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {isId ? 'Semua 8 Sektor Industri' : 'All 8 Industries Served'}
            </button>
          </div>

          <section className="bg-[#101E3A] text-white rounded-xl p-7 sm:p-10 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
              VALNUSA INDUSTRY SECTOR BRIEF
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              {activeIndustry.name[siteLang]}
            </h1>
            <p className="text-base text-[#75D3F5]">{activeIndustry.tagline[siteLang]}</p>
            <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">
              {activeIndustry.overview[siteLang]}
            </p>
            <div className="pt-2">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {isId ? 'Konsultasi di PALAPA untuk Sektor Ini' : 'Consult PALAPA for This Sector'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Tantangan Operasional Khas' : 'Operational & Reliability Challenges'}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                {activeIndustry.challenges[siteLang].map((ch) => (
                  <li key={ch} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
              <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Aplikasi Lapangan' : 'Typical Plant Applications'}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                {activeIndustry.applications[siteLang].map((app) => (
                  <li key={app} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Peralatan & Produk Relevan' : 'Relevant Products'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeIndustry.relevantProducts[siteLang].map((rp) => (
                  <li key={rp}>· {rp}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Teknologi yang Diterapkan' : 'Applicable Technologies'}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#526477] dark:text-slate-300">
                {activeIndustry.applicableTechnologies[siteLang].map((at) => (
                  <li key={at}>· {at}</li>
                ))}
              </ul>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Pilar Solusi Direkomendasikan' : 'Recommended Solutions'}
              </h3>
              {activeIndustry.recommendedSolutions.map((sid) => {
                const sol = SOLUTION_PILLARS.find((s) => s.id === sid);
                if (!sol) return null;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => onNavigateTab('solutions', { solutionId: sid })}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#DCE4EE] dark:border-slate-800 hover:border-[#1686C8] flex items-center justify-between gap-2 text-xs font-semibold text-[#101E3A] dark:text-slate-200"
                  >
                    <span>{sol.title[siteLang]}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1686C8]" />
                  </button>
                );
              })}
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
            <Factory className="w-4 h-4" />
            <span>VALNUSA INDUSTRIES · 8 STRATEGIC SECTORS</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Sektor Industri yang Dilayani' : 'Industries We Serve'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Pilih sektor industri untuk melihat tantangan operasional, produk terkait, teknologi relevan, atau langsung berkonsultasi dengan Mr. Palapa (PALAPA).'
              : 'Explore dedicated sector profiles covering plant challenges, equipment needs, applicable technologies, and direct consultation in PALAPA.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {INDUSTRY_DETAILS.map((sector) => (
            <div
              key={sector.slug}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                  {sector.name[siteLang]}
                </h2>
                <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                  {sector.tagline[siteLang]}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlug(sector.slug)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Detail Sektor' : 'View Sector'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#101E3A] dark:text-slate-300 hover:text-[#1686C8]"
                >
                  <span>PALAPA</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 5. TECHNOLOGIES COMPATIBILITY VIEW (/technologies direct route)           */
/* ========================================================================= */
export const TechnologiesView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
            <Cpu className="w-4 h-4" />
            <span>VALNUSA TECHNOLOGIES</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Teknologi & Kapabilitas Digital Industri' : 'Industrial Technologies & Digital Capabilities'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Evaluasi teknologi secara objektif mencakup Condition Monitoring, Predictive Analytics, IIoT, dan Smart Automation.'
              : 'Vendor-neutral evaluation and deployment architecture spanning Condition Monitoring, Predictive AI, IIoT, and Smart Automation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TECHNOLOGIES_CATALOG.map((tech) => (
            <div
              key={tech.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                  {tech.title[siteLang]}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {tech.overview[siteLang]}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                  {tech.keyCapabilities[siteLang].map((cap) => (
                    <li key={cap} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab('products', {
                      hubTab: 'technologies',
                      technologyId: tech.id,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Spesifikasi Lengkap' : 'Open 8-Section Spec'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                >
                  <span>{isId ? 'Buka PALAPA' : 'Open PALAPA'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 6. KNOWLEDGE CENTER (7 CATEGORIES, SEARCH, FEATURED + ARTICLE READER)     */
/* ========================================================================= */
interface KnowledgeCenterViewProps extends SharedActions {
  selectedArticleId?: string | null;
  onSelectArticle?: (articleId: string | null) => void;
}

export const ProjectsInsightsView: React.FC<KnowledgeCenterViewProps> = ({
  siteLang,
  selectedArticleId = null,
  onSelectArticle,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [internalArticleId, setInternalArticleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | KnowledgeCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeArticleId =
    selectedArticleId !== undefined ? selectedArticleId : internalArticleId;
  const setActiveArticleId = (id: string | null) => {
    if (onSelectArticle) onSelectArticle(id);
    else setInternalArticleId(id);
  };

  const activeArticle = activeArticleId
    ? INSIGHTS_ARTICLES.find((a) => a.id === activeArticleId) || null
    : null;

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INSIGHTS_ARTICLES.filter((art) => {
      if (selectedCategory !== 'all' && art.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        art.title[siteLang].toLowerCase().includes(q) ||
        art.summary[siteLang].toLowerCase().includes(q) ||
        art.category[siteLang].toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, siteLang]);

  if (activeArticle) {
    return (
      <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <button
            type="button"
            onClick={() => setActiveArticleId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isId ? 'Kembali ke Knowledge Center' : 'Back to Knowledge Center'}
          </button>

          <article className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-10 space-y-6">
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                {activeArticle.category[siteLang]} · {activeArticle.readTime} ·{' '}
                {activeArticle.publishedDate}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white leading-tight">
                {activeArticle.title[siteLang]}
              </h1>
              <p className="text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
                {activeArticle.summary[siteLang]}
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#334155] dark:text-slate-200 leading-relaxed">
              {activeArticle.body[siteLang].map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 p-5 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#101E3A] dark:text-white">
                {isId ? 'Poin Kunci Rekayasa' : 'Key Engineering Takeaways'}
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {activeArticle.keyTakeaways[siteLang].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {isId ? 'Diskusikan Topik Ini di PALAPA' : 'Discuss This Topic in PALAPA'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onNavigateTab('calculators')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                <Calculator className="w-3.5 h-3.5" />
                {isId ? 'Buka Engineering & ROI Workbench' : 'Open Engineering & ROI Workbench'}
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <BookOpen className="w-4 h-4" />
              <span>VALNUSA KNOWLEDGE CENTER</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Pusat Pengetahuan & Metodologi Industri' : 'Knowledge Center & Engineering Standards'}
            </h1>
            <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
              {isId
                ? '7 kategori wawasan teknis, keandalan aset, tren teknologi, transformasi digital, bisnis, serta studi kasus metodologis.'
                : 'Technical articles, reliability methodology guides, technology briefings, and investment governance resources across 7 categories.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('calculators')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors whitespace-nowrap self-start"
          >
            <Calculator className="w-4 h-4" />
            {isId ? 'Buka Engineering & ROI Workbench' : 'Open Engineering & ROI Workbench'}
          </button>
        </div>

        {/* Search & 7 Category Filters */}
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isId ? 'Cari artikel teknik, RCA, VFD, IIoT, ROI...' : 'Search technical guides, RCA, VFD, IIoT, ROI...'
              }
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                  : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
              }`}
            >
              {isId ? 'Semua (7 Kategori)' : 'All (7 Categories)'}
            </button>
            {KNOWLEDGE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                    : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300 hover:border-[#1686C8]'
                }`}
              >
                {cat.name[siteLang]}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((art) => (
            <article
              key={art.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                  {art.category[siteLang]} · {art.readTime}
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-[#101E3A] dark:text-white leading-snug">
                  {art.title[siteLang]}
                </h2>
                <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                  {art.summary[siteLang]}
                </p>
                <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                  {art.keyTakeaways[siteLang].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveArticleId(art.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Baca Lengkap' : 'Read Full Article'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                >
                  <span>PALAPA</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mt-0.5" />
          <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-[#101E3A] dark:text-white">
              {isId ? 'Catatan Transparansi Referensi Proyek: ' : 'Project Reference Transparency: '}
            </span>
            {isId
              ? 'VALNUSA hanya mempublikasikan referensi proyek dan data klien yang telah diverifikasi. Gunakan Kalkulator Engineering & ROI atau VALNUSA Workspace Report Studio untuk mendokumentasikan parameter fasilitas aktual Anda.'
              : 'VALNUSA publishes only verified client case histories and methodological templates. Use the Engineering & ROI Workbench or VALNUSA Workspace Report Studio to document your actual facility parameters.'}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* 7. CONTACT & PARTNERSHIP VIEW                                             */
/* ========================================================================= */
export const ContactUsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  const [inquiryType, setInquiryType] = useState<
    'Business Inquiry' | 'Technical Consultation' | 'Partnership Opportunity'
  >('Technical Consultation');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState<string>(INDUSTRY_VERTICALS[0]);
  const [topic, setTopic] = useState('Engineering & Industrial Technology Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const resp = await fetch('/api/contact/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          industry,
          topic: `[${inquiryType}] ${topic}`,
          message,
        }),
      });
      const data = (await resp.json()) as { sent?: boolean; error?: string };
      if (data.sent) {
        setFeedback({
          ok: true,
          text: isId
            ? 'Pesan Anda telah dikirim ke Valnusa Solutions (valnusa.solutions@gmail.com).'
            : 'Your message has been delivered to Valnusa Solutions (valnusa.solutions@gmail.com).',
        });
        setMessage('');
      } else {
        setFeedback({
          ok: false,
          text:
            data.error ||
            (isId
              ? 'Pengiriman email belum aktif karena konfigurasi SMTP_PASS server belum diisi.'
              : 'Email delivery is awaiting server SMTP_PASS configuration.'),
        });
      }
    } catch {
      setFeedback({
        ok: false,
        text: isId
          ? 'Koneksi terputus. Data masukan Anda tetap tersimpan—silakan coba lagi.'
          : 'Connection lost. Your previous input has been preserved.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyWhatsappTemplate = async () => {
    const text = [
      '*VALNUSA — Contact & Partnership Brief*',
      `Type: ${inquiryType}`,
      `Name: ${name || '-'}`,
      `Company: ${company || '-'}`,
      `Industry: ${industry}`,
      `Topic: ${topic}`,
      `Details: ${message || 'Requesting engineering or partnership discussion.'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
            CONTACT &amp; PARTNERSHIP · VALNUSA
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
            {isId ? 'Hubungi VALNUSA & Saluran Kemitraan' : 'Contact & Partnership Channels'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Terhubung untuk pertanyaan bisnis, konsultasi teknik, atau peluang kemitraan teknologi industri melalui email resmi atau platform PALAPA (mr-palapa.ai.studio).'
              : 'Connect for business inquiries, engineering consultations, or technology partnerships via email, WhatsApp brief, or PALAPA (mr-palapa.ai.studio).'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmitInquiry}
            className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Formulir Kontak & Kemitraan' : 'Direct Inquiry & Partnership Form'}
            </h2>

            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1.5">
                {isId ? 'Jenis Kebutuhan' : 'Inquiry Type'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    'Business Inquiry',
                    'Technical Consultation',
                    'Partnership Opportunity',
                  ] as const
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setInquiryType(t)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      inquiryType === t
                        ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                        : 'bg-[#F6F9FC] dark:bg-slate-950 border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                  {isId ? 'Nama Lengkap' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                  {isId ? 'Alamat Email' : 'Email Address'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                  {isId ? 'Perusahaan / Pabrik' : 'Company / Facility'}
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                  {isId ? 'Sektor Industri' : 'Industry Sector'}
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                >
                  {INDUSTRY_VERTICALS.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Topik' : 'Subject / Topic'}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Uraian Kebutuhan atau Proposal Kemitraan' : 'Project, Consultation, or Partnership Details'}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-lg text-xs border ${
                  feedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-50 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting
                ? isId
                  ? 'Mengirim...'
                  : 'Sending...'
                : isId
                ? 'Kirim Pesan via Email'
                : 'Send Inquiry via Email'}
            </button>
          </form>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <Mail className="w-4 h-4" />
                <span>Valnusa Solutions · Official Email</span>
              </div>
              <p className="text-sm font-semibold text-[#101E3A] dark:text-white">
                valnusa.solutions@gmail.com
              </p>
              <p className="text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                {isId
                  ? 'Saluran resmi untuk korespondensi bisnis, pengajuan kajian teknik, kemitraan teknologi, dan pengiriman laporan PDF.'
                  : 'Official channel for business inquiries, engineering engagements, technology partnerships, and formal PDF report delivery.'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp &amp; PALAPA (Mr. Palapa) Direct Channel</span>
              </div>
              <p className="text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                {isId
                  ? 'Salin ringkasan terstruktur untuk dibagikan via WhatsApp, atau langsung konsultasi interaktif dengan Mr. Palapa di mr-palapa.ai.studio.'
                  : 'Copy a structured inquiry brief for WhatsApp sharing, or start an interactive session directly with Mr. Palapa at mr-palapa.ai.studio.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopyWhatsappTemplate()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:bg-[#F6F9FC] dark:hover:bg-slate-800"
                >
                  {copiedWa ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedWa ? 'Copied' : isId ? 'Salin Ringkasan WhatsApp' : 'Copy WhatsApp Brief'}
                </button>
                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>{isId ? 'Buka PALAPA' : 'Open PALAPA'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
