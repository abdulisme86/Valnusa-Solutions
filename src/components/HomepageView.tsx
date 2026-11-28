import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Cog,
  Cpu,
  Factory,
  FileText,
  FolderKanban,
  Layers,
  Mail,
  Network,
  Package,
  Wrench,
} from 'lucide-react';
import {
  INDUSTRY_SECTORS,
  INSIGHTS_ARTICLES,
  PRODUCTS_CATALOG,
  SITE_COPY,
  SOLUTIONS_CATALOG,
  TECHNOLOGIES_CATALOG,
} from '../data/valnusaContent';
import {
  SERVICE_MODULES,
  type ServiceModuleId,
  type SiteLanguage,
  type WorkspaceTab,
} from '../types/vtba';

interface HomepageViewProps {
  siteLang: SiteLanguage;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenServiceDetail: (serviceId: ServiceModuleId) => void;
  onStartConsultation: (opts?: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
}

const SERVICE_ICONS: Record<ServiceModuleId, React.ComponentType<{ className?: string }>> = {
  'technical-assistant': Wrench,
  'business-advisory': Briefcase,
  'iiot-digitalization': Network,
  'maintenance-reliability': Activity,
  'engineering-solutions': Cog,
};

export const HomepageView: React.FC<HomepageViewProps> = ({
  siteLang,
  onNavigateTab,
  onOpenServiceDetail,
  onStartConsultation,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const copy = SITE_COPY[siteLang];
  const isId = siteLang === 'id';

  const primaryRowServices = SERVICE_MODULES.slice(0, 4);
  const wideService = SERVICE_MODULES[4];
  const WideIcon = SERVICE_ICONS[wideService.id];

  const scrollToServices = () => {
    const el = document.getElementById('explore-services');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      {/* 1. Corporate Hero Banner */}
      <section className="relative overflow-hidden bg-[#102747] text-white">
        {!heroImgFailed && (
          <img
            src="/src/assets/images/valnusa_engineering_banner_1795835883373.jpg"
            alt="Modern industrial processing facility and centrifugal pumping systems"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(16, 39, 71, 0.96) 0%, rgba(16, 39, 71, 0.88) 55%, rgba(16, 39, 71, 0.72) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wider uppercase text-[#20B9D2]">
              <span>VALNUSA</span>
              <span aria-hidden="true">·</span>
              <span>POWERED BY EXCELLENCE</span>
            </div>

            <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] text-white text-balance">
              Industrial Technology &amp; Engineering Solutions
            </h1>

            <p className="mt-4 text-base sm:text-xl font-medium text-sky-100/95 text-balance">
              Integrated Intelligence for Industrial Excellence
            </p>

            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              &ldquo;Intelligent assistance, strategic advisory, and engineering solutions for your business.&rdquo;
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToServices}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors whitespace-nowrap"
              >
                {copy.hero.primaryCtaServices}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStartConsultation({ serviceId: 'technical-assistant' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold rounded-lg border border-white/35 bg-white/10 text-white hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                {copy.hero.primaryCtaConsult}
                <ArrowRight className="w-4 h-4 text-[#20B9D2]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explore Our Services (4 + 1 Desktop Architecture) */}
      <section
        id="explore-services"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#102747] dark:text-white text-balance">
              Explore Our Services
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
              Intelligent assistance, strategic advisory, and engineering solutions for your business.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('services')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start sm:self-auto min-h-[40px]"
          >
            {copy.sections.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Desktop: 4-column top row */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {primaryRowServices.map((service) => {
            const Icon = SERVICE_ICONS[service.id];
            return (
              <div
                key={service.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenServiceDetail(service.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenServiceDetail(service.id);
                  }
                }}
                className="group bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-6 flex flex-col justify-between hover:border-[#147FA8] dark:hover:border-[#20B9D2] hover:shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147FA8]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#F4F7FA] dark:bg-slate-800 flex items-center justify-center text-[#147FA8] dark:text-[#20B9D2] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-[#526477] dark:text-slate-400">
                      {service.indexLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#102747] dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                    {service.description}
                  </p>

                  <ul className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                    {service.scope.slice(0, 5).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 w-1 h-1 rounded-full bg-[#20B9D2] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 min-h-[40px]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] group-hover:text-[#102747] dark:group-hover:text-white transition-colors">
                    {copy.sections.exploreService}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartConsultation({ serviceId: service.id });
                    }}
                    className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#F4F7FA] dark:bg-slate-800 text-[#102747] dark:text-slate-200 hover:bg-[#147FA8] hover:text-white transition-colors whitespace-nowrap"
                  >
                    {copy.sections.talkToAgent}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Wide Service 05 beneath row 1 */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenServiceDetail(wideService.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenServiceDetail(wideService.id);
            }
          }}
          className="mt-5 group bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-6 sm:p-7 hover:border-[#147FA8] dark:hover:border-[#20B9D2] hover:shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147FA8]"
        >
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F4F7FA] dark:bg-slate-800 flex items-center justify-center text-[#147FA8] dark:text-[#20B9D2] shrink-0">
                    <WideIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-[#526477] dark:text-slate-400">
                    {wideService.indexLabel}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-[#102747] dark:text-white">
                  {wideService.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed max-w-md">
                  {wideService.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 min-h-[40px] text-sm font-semibold text-[#147FA8] dark:text-[#20B9D2] group-hover:text-[#102747] dark:group-hover:text-white transition-colors">
                  <span>{copy.sections.exploreService}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartConsultation({ serviceId: wideService.id });
                  }}
                  className="px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md bg-[#F4F7FA] dark:bg-slate-800 text-[#102747] dark:text-slate-200 hover:bg-[#147FA8] hover:text-white transition-colors"
                >
                  {copy.sections.talkToAgent}
                </button>
              </div>
            </div>

            <div className="xl:col-span-7 pt-4 xl:pt-0 border-t xl:border-t-0 xl:border-l border-slate-100 dark:border-slate-800 xl:pl-7">
              <div className="text-xs font-semibold text-[#102747] dark:text-slate-200 mb-3">
                {isId ? 'Lingkup Rekayasa & Integrasi' : 'Engineering & Integration Scope'}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm text-[#526477] dark:text-slate-400">
                {wideService.scope.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-[#20B9D2] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About VALNUSA Executive Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#147FA8] dark:text-[#20B9D2]">
              VALNUSA · POWERED BY EXCELLENCE
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102747] dark:text-white">
              {copy.sections.aboutTitle}
            </h2>
            <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {copy.sections.aboutDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('about')}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#102747] dark:text-slate-200 hover:border-[#147FA8] transition-colors whitespace-nowrap"
            >
              {copy.sections.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Solutions & Products Dual Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Solutions */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  <Layers className="w-4 h-4" />
                  <span>{copy.nav.solutions}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('solutions')}
                  className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline"
                >
                  {copy.sections.viewAll}
                </button>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#102747] dark:text-white">
                {copy.sections.solutionsTitle}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {copy.sections.solutionsDesc}
              </p>

              <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                {SOLUTIONS_CATALOG.map((sol) => (
                  <button
                    key={sol.id}
                    type="button"
                    onClick={() => onOpenServiceDetail(sol.targetService)}
                    className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                        {sol.category[siteLang]}
                      </div>
                      <div className="text-sm font-semibold text-[#102747] dark:text-white group-hover:text-[#147FA8] transition-colors">
                        {sol.title[siteLang]}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#526477] group-hover:text-[#147FA8] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  <Package className="w-4 h-4" />
                  <span>{copy.nav.products}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('products')}
                  className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline"
                >
                  {copy.sections.viewAll}
                </button>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#102747] dark:text-white">
                {copy.sections.productsTitle}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {copy.sections.productsDesc}
              </p>

              <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                {PRODUCTS_CATALOG.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => onNavigateTab('products')}
                    className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                        {prod.category[siteLang]}
                      </div>
                      <div className="text-sm font-semibold text-[#102747] dark:text-white group-hover:text-[#147FA8] transition-colors">
                        {prod.name[siteLang]}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#526477] group-hover:text-[#147FA8] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Industries Served & 6. Core Technologies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                <Factory className="w-4 h-4" />
                <span>{copy.nav.industries}</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#102747] dark:text-white">
                {copy.sections.industriesTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {copy.sections.industriesDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('industries')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start sm:self-auto"
            >
              {copy.sections.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {INDUSTRY_SECTORS.map((sector) => (
              <button
                key={sector.name}
                type="button"
                onClick={() =>
                  onStartConsultation({
                    serviceId: 'engineering-solutions',
                    industry: sector.verticalMatch,
                  })
                }
                className="text-left p-3.5 rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F4F7FA] dark:bg-slate-950 hover:border-[#147FA8] dark:hover:border-[#20B9D2] transition-colors min-h-[60px] flex flex-col justify-between"
              >
                <span className="text-xs font-semibold text-[#102747] dark:text-white leading-snug">
                  {sector.name}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#147FA8] dark:text-[#20B9D2]">
                  {isId ? 'Konsultasi' : 'Consult'}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Core Technologies */}
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                <Cpu className="w-4 h-4" />
                <span>{copy.nav.technologies}</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#102747] dark:text-white">
                {copy.sections.technologiesTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {copy.sections.technologiesDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('technologies')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start sm:self-auto"
            >
              {copy.sections.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {TECHNOLOGIES_CATALOG.map((tech) => (
              <button
                key={tech.title.en}
                type="button"
                onClick={() => onNavigateTab('technologies')}
                className="text-left p-4 rounded-lg border border-[#DCE4EE] dark:border-slate-800 hover:border-[#147FA8] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-[#102747] dark:text-white leading-snug">
                    {tech.title[siteLang]}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#526477] dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {tech.summary[siteLang]}
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  {copy.sections.viewAll}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Projects & Technical Insights Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
              <BookOpen className="w-4 h-4" />
              <span>{copy.nav.insights}</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#102747] dark:text-white">
              {copy.sections.insightsTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
              {copy.sections.insightsDesc}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('calculators')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102747] dark:text-slate-200 hover:text-[#147FA8]"
            >
              <Calculator className="w-3.5 h-3.5 text-[#147FA8]" />
              {copy.sections.openWorkbench}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('insights')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline"
            >
              {copy.sections.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {INSIGHTS_ARTICLES.map((art) => (
            <article
              key={art.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="text-[11px] font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  {art.category[siteLang]}
                </div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-[#102747] dark:text-white leading-snug">
                  {art.title[siteLang]}
                </h3>
                <p className="mt-2 text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                  {art.summary[siteLang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartConsultation({
                    serviceId: art.serviceId,
                    promptTitle: art.title[siteLang],
                    promptSummary: art.starterPrompt,
                  })
                }
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start"
              >
                {copy.sections.talkToAgent}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* 8. VALNUSA Intelligence · Consultation Gateway + Workspace Shortcuts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-[#102747] text-white rounded-xl p-7 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#20B9D2]">
                VALNUSA · POWERED BY EXCELLENCE
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {copy.sections.gatewayTitle}
              </h2>
              <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                {copy.sections.gatewayDesc}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onStartConsultation({ serviceId: 'technical-assistant' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors whitespace-nowrap"
              >
                {copy.sections.talkToAgent}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-white/15 grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('calculators')}
              className="text-left rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <Calculator className="w-4 h-4 text-[#20B9D2] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">{copy.sections.openWorkbench}</div>
                <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                  {isId
                    ? 'Kalkulator hidraulik pompa & pemodelan CAPEX / OPEX / ROI / TCO.'
                    : 'Centrifugal pump hydraulics and CAPEX / OPEX / ROI / TCO modeling.'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="text-left rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <FileText className="w-4 h-4 text-[#20B9D2] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">{copy.sections.openReports}</div>
                <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                  {isId
                    ? 'Susun laporan PDF formal VALNUSA, ringkasan WhatsApp, dan kirim via email.'
                    : 'Generate formal VALNUSA PDF reports, WhatsApp briefs, and SMTP dispatch.'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('cases')}
              className="text-left rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 p-4 transition-colors flex items-start gap-3 min-h-[44px]"
            >
              <FolderKanban className="w-4 h-4 text-[#20B9D2] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">{copy.sections.openConsultations}</div>
                <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                  {isId
                    ? 'Buka kembali riwayat sesi konsultasi dan kalkulasi yang tersimpan.'
                    : 'Reopen saved technical consultations and engineering calculation cases.'}
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 9. Contact Us Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
              <Mail className="w-4 h-4" />
              <span>valnusa.solutions@gmail.com</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#102747] dark:text-white">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#102747] text-white hover:bg-[#147FA8] transition-colors whitespace-nowrap"
            >
              {copy.nav.contact}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onStartConsultation({ serviceId: 'technical-assistant' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#102747] dark:text-slate-200 hover:border-[#147FA8] transition-colors whitespace-nowrap"
            >
              {copy.sections.talkToAgent}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
