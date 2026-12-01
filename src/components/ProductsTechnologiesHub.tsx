import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Layers,
  Network,
  Package,
  Settings2,
} from 'lucide-react';
import { INDIVIDUAL_PRODUCTS, SYSTEM_SOLUTIONS } from '../data/productsCatalog';
import {
  INTEGRATED_ENGINEERING_SOLUTIONS,
  SOLUTION_PILLARS,
  TECHNOLOGIES_CATALOG,
  TECHNOLOGY_CATEGORIES,
  type TechnologyDetailItem,
} from '../data/valnusaContent';
import {
  PALAPA_PLATFORM_URL,
  type AssessmentType,
  type ServiceModuleId,
  type SiteLanguage,
  type SolutionId,
  type TechnologyCategoryId,
  type WorkspaceTab,
} from '../types/vtba';
import { ProductsView, type ProductsInitialFocus } from './ProductsCatalogView';
import type { ProductsHubTab } from './HomepageView';

interface ProductsTechnologiesHubProps {
  siteLang: SiteLanguage;
  initialHubTab?: ProductsHubTab;
  initialFocus?: ProductsInitialFocus | null;
  initialTechnologyCategoryId?: TechnologyCategoryId | null;
  initialTechnologyId?: string | null;
  onStartConsultation: (opts?: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
  onOpenServiceDetail: (serviceId: ServiceModuleId) => void;
  onOpenSolutionDetail: (solutionId: SolutionId) => void;
  onNavigateTab: (
    tab: WorkspaceTab,
    opts?: { calculatorType?: AssessmentType; productsFocus?: ProductsInitialFocus | null }
  ) => void;
}

const TECH_CATEGORY_ICONS: Record<
  TechnologyCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  'condition-monitoring': Activity,
  'predictive-ai-analytics': Cpu,
  'industrial-iot-digitalization': Network,
  'smart-automation-control': Settings2,
};

export const ProductsTechnologiesHub: React.FC<ProductsTechnologiesHubProps> = ({
  siteLang,
  initialHubTab = 'overview',
  initialFocus,
  initialTechnologyCategoryId,
  initialTechnologyId,
  onStartConsultation,
  onOpenServiceDetail,
  onOpenSolutionDetail,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [hubTab, setHubTab] = useState<ProductsHubTab>(initialHubTab);
  const [selectedTechCat, setSelectedTechCat] = useState<TechnologyCategoryId | 'all'>(
    initialTechnologyCategoryId || 'all'
  );
  const [selectedTechId, setSelectedTechId] = useState<string | null>(initialTechnologyId || null);
  const [localProductsFocus, setLocalProductsFocus] = useState<ProductsInitialFocus | null>(
    initialFocus ?? null
  );

  useEffect(() => {
    setHubTab(initialHubTab);
  }, [initialHubTab]);

  useEffect(() => {
    setLocalProductsFocus(initialFocus ?? null);
    if (
      initialFocus?.individualCategoryId ||
      initialFocus?.productId ||
      initialFocus?.section === 'individual'
    ) {
      setHubTab('products');
    } else if (
      initialFocus?.systemCategoryId ||
      initialFocus?.systemId ||
      initialFocus?.section === 'systems' ||
      initialFocus?.section === 'skid-builder'
    ) {
      setHubTab('integrated');
    }
  }, [initialFocus]);

  useEffect(() => {
    if (initialTechnologyCategoryId) {
      setSelectedTechCat(initialTechnologyCategoryId);
      setSelectedTechId(null);
      setHubTab('technologies');
    }
  }, [initialTechnologyCategoryId]);

  useEffect(() => {
    if (initialTechnologyId) {
      setSelectedTechId(initialTechnologyId);
      setHubTab('technologies');
    }
  }, [initialTechnologyId]);

  const activeTech: TechnologyDetailItem | null = selectedTechId
    ? TECHNOLOGIES_CATALOG.find((t) => t.id === selectedTechId) || null
    : null;

  const filteredTechs =
    selectedTechCat === 'all'
      ? TECHNOLOGIES_CATALOG
      : TECHNOLOGIES_CATALOG.filter((t) => t.categoryId === selectedTechCat);

  const openProductFromTech = (productId: string) => {
    setSelectedTechId(null);
    setHubTab('products');
    setLocalProductsFocus({ productId });
  };

  const openSystemFromSolution = (systemId: string) => {
    setLocalProductsFocus({ systemId });
  };

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      {/* Hub Header & Strict 3-Pillar Navigation */}
      <div className="bg-white dark:bg-slate-900 border-b border-[#DCE4EE] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                VALNUSA · PRODUCTS &amp; TECHNOLOGIES ECOSYSTEM
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Produk Industri, Teknologi & Solusi Rekayasa Terintegrasi'
                  : 'Industrial Products, Technologies & Integrated Engineering Solutions'}
              </h1>
              <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300">
                {isId
                  ? 'Struktur komersial & rekayasa terpisah secara jelas antara peralatan individual, kapabilitas teknologi industri, serta paket solusi rekayasa terpadu.'
                  : 'Clearly structured commercial and technical architecture separating individual industrial equipment, core technologies, and integrated multi-discipline engineering packages.'}
              </p>
            </div>
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap self-start"
            >
              {isId ? 'Buka PALAPA (Mr. Palapa)' : 'Open PALAPA (Mr. Palapa)'}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* 3-Pillar Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist">
            {[
              {
                id: 'overview' as const,
                label: isId ? 'Ikhtisar Platform (3 Pilar)' : 'Platform Overview (3 Pillars)',
              },
              {
                id: 'products' as const,
                label: isId ? 'A. Produk Industri (48 Lini)' : 'A. Industrial Products (48 Lines)',
              },
              {
                id: 'technologies' as const,
                label: isId ? 'B. Teknologi Industri (4 Bidang)' : 'B. Industrial Technologies (4 Domains)',
              },
              {
                id: 'integrated' as const,
                label: isId
                  ? 'C. Solusi Rekayasa & Skid Terintegrasi'
                  : 'C. Integrated Engineering & Skid Solutions',
              },
            ].map((t) => {
              const active = hubTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setHubTab(t.id);
                    setSelectedTechId(null);
                    if (t.id === 'products') {
                      setLocalProductsFocus({ section: 'individual' });
                    } else if (t.id === 'integrated') {
                      setLocalProductsFocus({ section: 'systems' });
                    } else {
                      setLocalProductsFocus(null);
                    }
                  }}
                  className={`px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8] dark:border-[#1686C8]'
                      : 'bg-[#F6F9FC] dark:bg-slate-950 text-[#526477] dark:text-slate-300 border-[#DCE4EE] dark:border-slate-800 hover:border-[#1686C8]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: PLATFORM OVERVIEW (STRICT 3-PILLAR ENTRY)                    */}
      {/* =================================================================== */}
      {hubTab === 'overview' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pillar A Card */}
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                    PILLAR A
                  </span>
                  <Package className="w-5 h-5 text-[#1686C8]" />
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Produk Industri' : 'Industrial Products'}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {isId
                    ? 'Peralatan mekanikal, katup industri, penukar panas, pengaman tekanan, instrumentasi lapangan, dan filtrasi sebagai unit individual.'
                    : 'Individual rotating machinery, industrial & control valves, PSVs, heat exchangers, instrumentation, and conditioning hardware.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHubTab('products');
                  setLocalProductsFocus({ section: 'individual' });
                }}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors self-start"
              >
                {isId ? 'Buka Katalog Produk' : 'Open Products Catalog'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pillar B Card */}
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                    PILLAR B
                  </span>
                  <Cpu className="w-5 h-5 text-[#1686C8]" />
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Teknologi Industri' : 'Industrial Technologies'}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {isId
                    ? 'Condition Monitoring, Analitik Prediktif & AI, IIoT & Digitalisasi Pabrik, serta Otomasi & Kontrol Cerdas dengan halaman spesifikasi lengkap.'
                    : 'Condition Monitoring, Predictive Maintenance & AI Analytics, IIoT & Digitalization, and Smart Automation with deep architecture pages.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHubTab('technologies');
                  setSelectedTechId(null);
                }}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors self-start"
              >
                {isId ? 'Jelajahi 4 Bidang Teknologi' : 'Explore 4 Technology Domains'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pillar C Card */}
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                    PILLAR C
                  </span>
                  <Layers className="w-5 h-5 text-[#1686C8]" />
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Solusi Rekayasa Terintegrasi' : 'Integrated Engineering Solutions'}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {isId
                    ? 'Menggabungkan peralatan proses dan teknologi digital menjadi sistem fungsional terpadu dan paket skid modular.'
                    : 'Uniting industrial hardware with monitoring, automation, and hydraulic/thermal engineering into functional plant systems and skids.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHubTab('integrated');
                  setLocalProductsFocus({ section: 'systems' });
                }}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors self-start"
              >
                {isId ? 'Lihat Solusi Terintegrasi' : 'Explore Integrated Solutions'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Preview of Technologies inside Overview */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
                {isId ? 'Sorotan Teknologi Industri' : 'Industrial Technologies Spotlight'}
              </h2>
              <button
                type="button"
                onClick={() => setHubTab('technologies')}
                className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                {isId ? 'Lihat Semua Teknologi ->' : 'View All Technologies ->'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {TECHNOLOGY_CATEGORIES.map((cat) => {
                const Icon = TECH_CATEGORY_ICONS[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedTechCat(cat.id);
                      setSelectedTechId(null);
                      setHubTab('technologies');
                    }}
                    className="text-left bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 hover:border-[#1686C8] transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <Icon className="w-5 h-5 text-[#1686C8] dark:text-[#38BDF8]" />
                      <h3 className="mt-3 font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {cat.name[siteLang]}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                        {cat.subtitle[siteLang]}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      {isId ? 'Pelajari' : 'Explore'}
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Brands & Principals Coverage Architecture (Transparent Portfolio Directory) */}
          <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                  {isId
                    ? 'Cakupan Merek & Prinsipal Peralatan Industri'
                    : 'Equipment Disciplines & Principal Coverage'}
                </h2>
                <p className="mt-1 text-xs text-[#526477] dark:text-slate-300 max-w-3xl leading-relaxed">
                  {isId
                    ? 'VALNUSA bekerja lintas standar internasional (API, ASME, ISO, IEC, ISA) untuk mendukung pengadaan, keandalan, dan integrasi sistem tanpa mengunci pelanggan pada satu vendor.'
                    : 'VALNUSA specifies and supports equipment across international engineering standards (API, ASME, ISO, IEC, ISA) with vendor-neutral reliability and system integration support.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('contact')}
                className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
              >
                {isId ? 'Konfirmasi Prinsipal Resmi ->' : 'Request Principal Confirmation ->'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
              {[
                {
                  domain: isId ? 'Rotating Equipment' : 'Rotating Equipment',
                  scope: isId
                    ? 'Pompa sentrifugal/multistage, kompresor, blower, dan sistem penyegelan mekanis'
                    : 'Centrifugal & multistage pumps, compressors, blowers, and mechanical seals',
                },
                {
                  domain: isId ? 'Valves & Pressure Protection' : 'Valves & Pressure Protection',
                  scope: isId
                    ? 'Control valve, isolation valve, aktuator pneumatik/elektrik, dan PSV'
                    : 'Control valves, isolation valves, pneumatic/electric actuators, and PSVs',
                },
                {
                  domain: isId ? 'Condition Monitoring & IIoT' : 'Condition Monitoring & IIoT',
                  scope: isId
                    ? 'Sensor vibrasi nirkabel/kabel, termografi, analisis oli, dan gateway edge'
                    : 'Wired/wireless vibration sensors, thermography, oil sensors, and edge gateways',
                },
                {
                  domain: isId ? 'Thermal, Filtration & Skid' : 'Thermal, Filtration & Skid',
                  scope: isId
                    ? 'Shell-and-tube / plate heat exchanger, sistem filtrasi, dan paket skid teruji'
                    : 'Shell-and-tube / plate heat exchangers, filtration, and engineered skid packages',
                },
              ].map((item) => (
                <div
                  key={item.domain}
                  className="p-4 rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 space-y-1.5"
                >
                  <div className="font-display font-semibold text-[#101E3A] dark:text-white">
                    {item.domain}
                  </div>
                  <p className="text-[#526477] dark:text-slate-400 leading-relaxed">
                    {item.scope}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-[#526477] dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
              {isId
                ? 'Catatan Transparansi: Daftar merek dan surat penunjukan prinsipal spesifik diberikan sesuai ruang lingkup proyek dan otorisasi komersial terverifikasi — hubungi VALNUSA untuk konfirmasi ketersediaan merek tertentu.'
                : 'Transparency Note: Specific OEM authorizations and regional brand representation vary by project scope and territory — contact VALNUSA to verify authorized principal coverage for your facility.'}
            </p>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: A. INDUSTRIAL PRODUCTS (EXISTING 48-LINE FULL CATALOG)       */}
      {/* =================================================================== */}
      {hubTab === 'products' && (
        <ProductsView
          siteLang={siteLang}
          initialFocus={localProductsFocus}
          onStartConsultation={onStartConsultation}
          onOpenServiceDetail={onOpenServiceDetail}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* =================================================================== */}
      {/* TAB 3: B. INDUSTRIAL TECHNOLOGIES (4 CATEGORIES + 8-SECTION DETAIL) */}
      {/* =================================================================== */}
      {hubTab === 'technologies' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {activeTech ? (
            /* DEDICATED 8-SECTION TECHNOLOGY DETAIL PAGE */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedTechId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {isId ? 'Kembali ke Daftar Teknologi Industri' : 'Back to Industrial Technologies'}
                </button>
              </div>

              {/* Hero Banner */}
              <section className="bg-[#101E3A] text-white rounded-xl p-7 sm:p-10">
                <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  {TECHNOLOGY_CATEGORIES.find((c) => c.id === activeTech.categoryId)?.name[siteLang]}
                </div>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
                  {activeTech.title[siteLang]}
                </h2>
                <p className="mt-2 text-base text-[#75D3F5]">{activeTech.tagline[siteLang]}</p>
                <div className="mt-6">
                  <a
                    href={PALAPA_PLATFORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                  >
                    {isId ? 'Evaluasi Teknologi di PALAPA' : 'Evaluate Technology in PALAPA'}
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </section>

              {/* 1. Overview & 2. How It Works */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">01</div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Ikhtisar Teknologi' : '1. Overview'}
                  </h3>
                  <p className="mt-3 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                    {activeTech.overview[siteLang]}
                  </p>
                </section>

                <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">02</div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Cara Kerja & Alur Sinyal' : '2. How It Works'}
                  </h3>
                  <ol className="mt-3 space-y-2.5 text-sm text-[#526477] dark:text-slate-300">
                    {activeTech.howItWorks[siteLang].map((step, i) => (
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

              {/* 3. Key Capabilities, 4. Industrial Applications, 5. Integration, 6. Expected Benefits */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">03</div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Kapabilitas Utama' : '3. Key Capabilities'}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                    {activeTech.keyCapabilities[siteLang].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">04</div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Aplikasi Industri' : '4. Industrial Applications'}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                    {activeTech.industrialApplications[siteLang].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">05</div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Kemungkinan Integrasi' : '5. Integration Possibilities'}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                    {activeTech.integrationPossibilities[siteLang].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1686C8] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">06</div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Manfaat yang Diharapkan' : '6. Expected Benefits'}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#526477] dark:text-slate-300">
                    {activeTech.expectedBenefits[siteLang].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* 7. Related Products & 8. Related Solutions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">07</div>
                  <h3 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Produk Industri Terkait' : '7. Related Products'}
                  </h3>
                  <div className="space-y-2">
                    {activeTech.relatedProductIds.map((pid) => {
                      const prod = INDIVIDUAL_PRODUCTS.find((p) => p.id === pid);
                      if (!prod) return null;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => openProductFromTech(pid)}
                          className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#DCE4EE] dark:border-slate-800 hover:border-[#1686C8] flex items-center justify-between gap-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100"
                        >
                          <span>{prod.name[siteLang]}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1686C8]" />
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                  <div className="text-[11px] font-mono text-[#1686C8] dark:text-[#38BDF8]">08</div>
                  <h3 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                    {isId ? 'Pilar Solusi Terkait' : '8. Related Solutions'}
                  </h3>
                  <div className="space-y-2">
                    {activeTech.relatedSolutionIds.map((sid) => {
                      const sol = SOLUTION_PILLARS.find((s) => s.id === sid);
                      if (!sol) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => onOpenSolutionDetail(sid)}
                          className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#DCE4EE] dark:border-slate-800 hover:border-[#1686C8] flex items-center justify-between gap-2 text-xs font-semibold text-[#101E3A] dark:text-slate-100"
                        >
                          <span>{sol.title[siteLang]}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1686C8]" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            /* TECHNOLOGIES CATEGORY FILTER + LIST */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTechCat('all')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                    selectedTechCat === 'all'
                      ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                      : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
                  }`}
                >
                  {isId ? 'Semua Bidang Teknologi' : 'All Technology Domains'}
                </button>
                {TECHNOLOGY_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedTechCat(cat.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      selectedTechCat === cat.id
                        ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                        : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300 hover:border-[#1686C8]'
                    }`}
                  >
                    {cat.name[siteLang]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTechs.map((tech) => {
                  const cat = TECHNOLOGY_CATEGORIES.find((c) => c.id === tech.categoryId);
                  return (
                    <div
                      key={tech.id}
                      className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                          {cat?.name[siteLang]}
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                          {tech.title[siteLang]}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                          {tech.overview[siteLang]}
                        </p>
                        <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                          {tech.keyCapabilities[siteLang].map((cap) => (
                            <li key={cap} className="flex items-start gap-2">
                              <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedTechId(tech.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                        >
                          {isId ? 'Buka Spesifikasi 8-Bagian' : 'Open 8-Section Spec'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={PALAPA_PLATFORM_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#F6F9FC] dark:bg-slate-800 text-[#101E3A] dark:text-slate-200 hover:bg-[#1686C8] hover:text-white transition-colors"
                        >
                          <span>{isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: C. INTEGRATED ENGINEERING SOLUTIONS + SKID PACKAGES (18+4L)  */}
      {/* =================================================================== */}
      {hubTab === 'integrated' && (
        <div className="space-y-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                BRIDGE PACKAGES · PRODUCTS + TECHNOLOGIES + ENGINEERING
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Solusi Rekayasa Terintegrasi (Produk + Teknologi)'
                  : 'Integrated Engineering Solutions (Hardware + Digital Intelligence)'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300 max-w-3xl">
                {isId
                  ? 'Setiap solusi menggabungkan peralatan proses, sensor pemantauan, kontrol otomasi, serta kerangka kelayakan finansial VALNUSA.'
                  : 'Each engineered solution combines physical industrial equipment with instrumentation, predictive analytics, and ROI validation.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {INTEGRATED_ENGINEERING_SOLUTIONS.map((ies) => {
                const matchedSystem = ies.relatedSystemId
                  ? SYSTEM_SOLUTIONS.find((s) => s.id === ies.relatedSystemId)
                  : undefined;
                return (
                  <div
                    key={ies.id}
                    className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                        {ies.domainLabel[siteLang]}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                        {ies.title[siteLang]}
                      </h3>
                      <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Tantangan: ' : 'Challenge: '}
                        </strong>
                        {ies.challenges[siteLang]}
                      </p>
                      <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Pendekatan: ' : 'Engineering Approach: '}
                        </strong>
                        {ies.engineeringApproach[siteLang]}
                      </p>

                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                        <div className="p-3 rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800">
                          <div className="font-semibold text-[#101E3A] dark:text-white mb-1">
                            {isId ? 'Produk Terkait' : 'Equipment Scope'}
                          </div>
                          <ul className="space-y-0.5 text-[#526477] dark:text-slate-400">
                            {ies.relevantProducts[siteLang].map((rp) => (
                              <li key={rp}>· {rp}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800">
                          <div className="font-semibold text-[#101E3A] dark:text-white mb-1">
                            {isId ? 'Teknologi & Manfaat' : 'Technology & Benefits'}
                          </div>
                          <ul className="space-y-0.5 text-[#526477] dark:text-slate-400">
                            {ies.expectedBenefits[siteLang].slice(0, 3).map((eb) => (
                              <li key={eb}>· {eb}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      {matchedSystem ? (
                        <button
                          type="button"
                          onClick={() => openSystemFromSolution(matchedSystem.id)}
                          className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                        >
                          {isId ? 'Buka Paket Skid Terkait ↓' : 'View Linked Skid Package ↓'}
                        </button>
                      ) : (
                        <span />
                      )}
                      <a
                        href={PALAPA_PLATFORM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
                      >
                        {isId ? 'Konsultasi di PALAPA' : 'Consult in PALAPA'}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Interactive 18 Integrated System Packages + 4-Layer Skid Workbench */}
          <ProductsView
            siteLang={siteLang}
            initialFocus={localProductsFocus || { section: 'systems' }}
            onStartConsultation={onStartConsultation}
            onOpenServiceDetail={onOpenServiceDetail}
            onNavigateTab={onNavigateTab}
          />
        </div>
      )}
    </div>
  );
};
