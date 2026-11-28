import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
  Cog,
  Copy,
  Cpu,
  Factory,
  Layers,
  Mail,
  MessageSquare,
  Network,
  Package,
  Send,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  INDUSTRY_SECTORS,
  INSIGHTS_ARTICLES,
  PRODUCTS_CATALOG,
  SOLUTIONS_CATALOG,
  TECHNOLOGIES_CATALOG,
} from '../data/valnusaContent';
import {
  INDUSTRY_VERTICALS,
  SERVICE_MODULES,
  type ServiceModuleId,
  type SiteLanguage,
  type WorkspaceTab,
} from '../types/vtba';

const SERVICE_ICONS: Record<ServiceModuleId, React.ComponentType<{ className?: string }>> = {
  'technical-assistant': Wrench,
  'business-advisory': Briefcase,
  'iiot-digitalization': Network,
  'maintenance-reliability': Activity,
  'engineering-solutions': Cog,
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
  onNavigateTab: (tab: WorkspaceTab) => void;
}

export const AboutUsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onOpenServiceDetail,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <section className="bg-[#102747] text-white rounded-xl p-7 sm:p-10">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#20B9D2]">
            VALNUSA · POWERED BY EXCELLENCE
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Industrial Technology &amp; Engineering Solutions
          </h1>
          <p className="mt-2 text-base sm:text-lg font-medium text-sky-100">
            Integrated Intelligence for Industrial Excellence
          </p>
          <p className="mt-4 text-sm text-slate-200 leading-relaxed max-w-3xl">
            {isId
              ? 'VALNUSA adalah platform terpadu teknologi industri dan konsultasi rekayasa yang menghubungkan keahlian teknik mekanikal dan proses, strategi keandalan aset, transformasi digital IIoT, serta analisis kelayakan bisnis bagi insinyur, tim pemeliharaan, dan pengambil keputusan.'
              : 'VALNUSA is an integrated industrial technology and engineering advisory platform uniting mechanical, electrical, instrumentation, and process intelligence with asset reliability, IIoT digitalization, and commercial feasibility for plant leaders and engineers.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStartConsultation({ serviceId: 'engineering-solutions' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors"
            >
              Talk to AI Agent
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Vision, Mission & Approach */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#102747] dark:text-white">
              {isId ? 'Visi & Posisi' : 'Vision & Positioning'}
            </h2>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {isId
                ? 'Menjadi ekosistem kecerdasan industri yang menghubungkan engineering, teknologi, dan dampak bisnis dalam satu pengalaman digital yang andal.'
                : 'To connect engineering fundamentals, industrial technology assessment, and commercial viability inside one trustworthy digital advisory ecosystem.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#102747] dark:text-white">
              {isId ? 'Pendekatan Profesional' : 'Professional Approach'}
            </h2>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {isId
                ? 'Setiap analisis membedakan fakta lapangan yang terverifikasi, asumsi pengguna, tolok ukur estimasi, dan hipotesis akar masalah tanpa fabrikasi data.'
                : 'Every engagement distinguishes verified field facts, explicit assumptions, preliminary estimates, and testable hypotheses without fabricated data.'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#102747] dark:text-white">
              {isId ? 'Integrasi Lintas Disiplin' : 'Cross-Discipline Chain'}
            </h2>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
              {isId
                ? 'Analisis terstruktur dari Komponen -> Peralatan -> Proses -> Sistem Pabrik -> Kinerja Operasi -> Dampak Finansial CAPEX/OPEX.'
                : 'Structured reasoning across Component -> Equipment -> Process -> System -> Plant Performance -> Business Impact.'}
            </p>
          </div>
        </section>

        {/* Five Core Service Pillars */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Lima Pilar Layanan Utama' : 'Five Core Service Modules'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SERVICE_MODULES.map((mod) => (
              <div
                key={mod.id}
                className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                    {mod.indexLabel}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#102747] dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenServiceDetail(mod.id)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start"
                >
                  Explore Service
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

export const ServicesOverviewView: React.FC<SharedActions> = ({
  siteLang,
  onOpenServiceDetail,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
              VALNUSA · POWERED BY EXCELLENCE
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
              Explore Our Services
            </h1>
            <p className="mt-2 text-sm text-[#526477] dark:text-slate-300">
              Intelligent assistance, strategic advisory, and engineering solutions for your business.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartConsultation({ serviceId: 'technical-assistant' })}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors whitespace-nowrap self-start"
          >
            Talk to AI Agent
            <ArrowRight className="w-4 h-4" />
          </button>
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
                    <div className="w-10 h-10 rounded-lg bg-[#F4F7FA] dark:bg-slate-800 flex items-center justify-center text-[#147FA8] dark:text-[#20B9D2]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-[#526477] dark:text-slate-400">
                      {svc.indexLabel}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-[#102747] dark:text-white">
                    {svc.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300">
                    {svc.description}
                  </p>
                  <ul className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#526477] dark:text-slate-400">
                    {svc.scope.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-[#20B9D2] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenServiceDetail(svc.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline min-h-[40px]"
                  >
                    {isId ? 'Detail Layanan' : 'Explore Service'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartConsultation({ serviceId: svc.id })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#102747] text-white hover:bg-[#147FA8] transition-colors"
                  >
                    Talk to AI Agent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SolutionsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onOpenServiceDetail,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
            <Layers className="w-4 h-4" />
            <span>VALNUSA SOLUTIONS</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Solusi Rekayasa & Teknologi Terpadu' : 'Integrated Industrial Solutions'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Solusi terstruktur yang dirancang untuk menjawab permasalahan operasional, keandalan aset, efisiensi energi, dan kelayakan investasi.'
              : 'Problem-oriented engineering and technology frameworks addressing operational bottlenecks, asset reliability, and investment governance.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SOLUTIONS_CATALOG.map((sol) => (
            <div
              key={sol.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  {sol.category[siteLang]}
                </div>
                <h2 className="font-display text-lg font-bold text-[#102747] dark:text-white">
                  {sol.title[siteLang]}
                </h2>
                <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                  <span className="font-semibold text-[#102747] dark:text-slate-100">
                    {isId ? 'Tantangan: ' : 'Challenge: '}
                  </span>
                  {sol.challenge[siteLang]}
                </div>
                <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                  <span className="font-semibold text-[#102747] dark:text-slate-100">
                    {isId ? 'Pendekatan: ' : 'Approach: '}
                  </span>
                  {sol.approach[siteLang]}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenServiceDetail(sol.targetService)}
                  className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline"
                >
                  {isId ? 'Lihat Layanan Terkait' : 'View Related Service'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartConsultation({
                      serviceId: sol.targetService,
                      promptTitle: sol.title[siteLang],
                      promptSummary: `${sol.title[siteLang]}\nChallenge: ${sol.challenge[siteLang]}\nProposed Approach: ${sol.approach[siteLang]}`,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] transition-colors"
                >
                  Talk to AI Agent
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProductsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
            <Package className="w-4 h-4" />
            <span>VALNUSA PORTFOLIO</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Produk & Kapabilitas Platform' : 'Products & Digital Capabilities'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Modul perangkat lunak konsultasi, alat kalkulasi teknik, sistem laporan PDF, dan kerangka evaluasi teknologi industri.'
              : 'Structured advisory software, deterministic engineering calculators, formal PDF reporting tools, and vendor-neutral evaluation frameworks.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRODUCTS_CATALOG.map((prod) => (
            <div
              key={prod.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  {prod.category[siteLang]}
                </div>
                <h2 className="font-display text-lg font-bold text-[#102747] dark:text-white">
                  {prod.name[siteLang]}
                </h2>
                <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {prod.description[siteLang]}
                </p>

                <div className="pt-2">
                  <div className="text-xs font-semibold text-[#102747] dark:text-slate-200 mb-1.5">
                    {isId ? 'Parameter Input / Spesifikasi Utama:' : 'Required Parameters / Scope:'}
                  </div>
                  <ul className="space-y-1 text-xs text-[#526477] dark:text-slate-400">
                    {prod.keyParametersToSpecify[siteLang].map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-[#20B9D2] shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-xs text-[#526477] dark:text-slate-400 pt-1">
                  <span className="font-semibold text-[#102747] dark:text-slate-200">
                    {isId ? 'Aplikasi: ' : 'Applications: '}
                  </span>
                  {prod.applications[siteLang]}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                {prod.id === 'prod-report-studio' ? (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('reports')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e]"
                  >
                    {isId ? 'Buka My Reports' : 'Open My Reports'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : prod.id === 'prod-calc-suite' ? (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('calculators')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e]"
                  >
                    {isId ? 'Buka Kalkulator' : 'Open Calculators'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onStartConsultation({
                        serviceId: prod.relatedService,
                        promptTitle: prod.name[siteLang],
                        promptSummary: prod.description[siteLang],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e]"
                  >
                    Talk to AI Agent
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigateTab('contact')}
                  className="text-xs font-semibold text-[#102747] dark:text-slate-300 hover:underline"
                >
                  {isId ? 'Ajukan Pertanyaan' : 'Send Inquiry'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const IndustriesView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
            <Factory className="w-4 h-4" />
            <span>VALNUSA INDUSTRIES</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Sektor Industri yang Dilayani' : 'Industries Served'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Pilih sektor industri Anda untuk langsung berdiskusi dengan AI Agent sesuai karakteristik proses dan peralatan pabrik terkait.'
              : 'Select any sector below to launch an AI consultation pre-aligned with its process environment and asset reliability demands.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {INDUSTRY_SECTORS.map((sector) => (
            <div
              key={sector.name}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-base font-bold text-[#102747] dark:text-white">
                  {sector.name}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {sector.focus[siteLang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartConsultation({
                    serviceId: 'engineering-solutions',
                    industry: sector.verticalMatch,
                  })
                }
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start min-h-[36px]"
              >
                {isId ? 'Konsultasi Sektor Ini' : 'Consult for This Sector'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TechnologiesView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
            <Cpu className="w-4 h-4" />
            <span>VALNUSA TECHNOLOGIES</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Kapabilitas Teknologi & Digitalisasi' : 'Technologies & Digital Capabilities'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Evaluasi teknologi secara objektif mencakup AI, IIoT, analitik prediktif, smart monitoring, otomasi, integrasi data, dan rekayasa digital.'
              : 'Objective assessment and integration architecture spanning AI, IIoT, predictive analytics, smart monitoring, automation, and digital engineering.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TECHNOLOGIES_CATALOG.map((tech) => (
            <div
              key={tech.title.en}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#102747] dark:text-white">
                  {tech.title[siteLang]}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                  {tech.summary[siteLang]}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                  {tech.capabilities[siteLang].map((cap) => (
                    <li key={cap} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-[#20B9D2] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onStartConsultation({ serviceId: tech.serviceLink })}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start"
              >
                Talk to AI Agent
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProjectsInsightsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
              <BookOpen className="w-4 h-4" />
              <span>PROJECTS &amp; INSIGHTS</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
              {isId ? 'Wawasan Rekayasa & Metodologi' : 'Engineering Insights & Advisory Standards'}
            </h1>
            <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
              {isId
                ? 'Referensi metodologi diagnostik, tata kelola kelayakan investasi, dan perangkat hitung rekayasa.'
                : 'Technical articles, diagnostic principles, and deterministic engineering & ROI modeling resources.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('calculators')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#102747] text-white hover:bg-[#147FA8] transition-colors whitespace-nowrap self-start"
          >
            <Calculator className="w-4 h-4" />
            {isId ? 'Buka Engineering & ROI Workbench' : 'Open Engineering & ROI Workbench'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {INSIGHTS_ARTICLES.map((art) => (
            <article
              key={art.id}
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                  {art.category[siteLang]}
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-[#102747] dark:text-white leading-snug">
                  {art.title[siteLang]}
                </h2>
                <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                  {art.summary[siteLang]}
                </p>
                <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                  {art.keyTakeaways[siteLang].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-[#20B9D2] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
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
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2] hover:underline self-start"
              >
                {isId ? 'Diskusikan Topik Ini' : 'Discuss in Consultation'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>

        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#147FA8] dark:text-[#20B9D2] shrink-0 mt-0.5" />
          <div className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-[#102747] dark:text-white">
              {isId ? 'Catatan Transparansi Referensi Proyek: ' : 'Project Reference Transparency: '}
            </span>
            {isId
              ? 'VALNUSA hanya mempublikasikan referensi proyek dan testimoni klien yang telah diverifikasi dan disetujui. Gunakan Kalkulator Engineering & ROI atau Studio Laporan untuk membangun evaluasi berbasis data aktual fasilitas Anda.'
              : 'VALNUSA publishes only verified and approved client case histories. Use the Engineering & ROI Workbench or Report Studio to model and document your actual plant parameters.'}
          </div>
        </section>
      </div>
    </div>
  );
};

export const ContactUsView: React.FC<SharedActions> = ({
  siteLang,
  onStartConsultation,
}) => {
  const isId = siteLang === 'id';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState<string>(INDUSTRY_VERTICALS[0]);
  const [topic, setTopic] = useState('Technical & Engineering Advisory');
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
        body: JSON.stringify({ name, email, company, industry, topic, message }),
      });
      const data = (await resp.json()) as { sent?: boolean; error?: string };
      if (data.sent) {
        setFeedback({
          ok: true,
          text: isId
            ? 'Pertanyaan Anda telah dikirim ke Valnusa Solutions (valnusa.solutions@gmail.com).'
            : 'Your inquiry has been delivered to Valnusa Solutions (valnusa.solutions@gmail.com).',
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
      '*VALNUSA — Industrial Consultation Inquiry*',
      `Name: ${name || '-'}`,
      `Company: ${company || '-'}`,
      `Industry: ${industry}`,
      `Topic: ${topic}`,
      `Details: ${message || 'Requesting technical/business advisory consultation.'}`,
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
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div className="text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
            CONTACT VALNUSA
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#102747] dark:text-white">
            {isId ? 'Hubungi Tim & Saluran Konsultasi VALNUSA' : 'Contact & Consultation Channels'}
          </h1>
          <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
            {isId
              ? 'Terhubung langsung melalui email resmi Valnusa Solutions, siapkan ringkasan konsultasi WhatsApp, atau mulai sesi dengan AI Agent.'
              : 'Send a direct engineering or commercial inquiry to Valnusa Solutions, prepare a WhatsApp brief, or start an AI consultation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inquiry Form */}
          <form
            onSubmit={handleSubmitInquiry}
            className="lg:col-span-7 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#102747] dark:text-white">
              {isId ? 'Formulir Pertanyaan Bisnis & Teknik' : 'Direct Inquiry Form'}
            </h2>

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
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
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
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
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
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                  {isId ? 'Sektor Industri' : 'Industry Sector'}
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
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
                {isId ? 'Topik Layanan' : 'Inquiry Topic'}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Uraian Kebutuhan atau Permasalahan' : 'Project or Technical Details'}
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white hover:bg-[#116b8e] disabled:opacity-50 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting
                ? isId
                  ? 'Mengirim...'
                  : 'Sending...'
                : isId
                ? 'Kirim Pertanyaan via Email'
                : 'Send Inquiry via Email'}
            </button>
          </form>

          {/* Direct Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                <Mail className="w-4 h-4" />
                <span>Valnusa Solutions · Email</span>
              </div>
              <p className="text-sm font-semibold text-[#102747] dark:text-white">
                valnusa.solutions@gmail.com
              </p>
              <p className="text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                {isId
                  ? 'Digunakan untuk korespondensi bisnis, pengajuan kajian teknik, dan pengiriman laporan PDF formal.'
                  : 'Official email channel for engineering inquiries, advisory coordination, and formal PDF report delivery.'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147FA8] dark:text-[#20B9D2]">
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Consultation Channel</span>
              </div>
              <p className="text-xs text-[#526477] dark:text-slate-400 leading-relaxed">
                {isId
                  ? 'Salin format ringkasan konsultasi terstruktur untuk dibagikan melalui WhatsApp, atau gunakan mode WhatsApp / Mobile langsung di AI Consultation Workspace.'
                  : 'Copy a structured inquiry brief for WhatsApp sharing, or switch to WhatsApp / Mobile output format inside the AI Consultation Workspace.'}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopyWhatsappTemplate()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#102747] dark:text-slate-200 hover:bg-[#F4F7FA] dark:hover:bg-slate-800"
                >
                  {copiedWa ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedWa ? 'Copied' : isId ? 'Salin Ringkasan WhatsApp' : 'Copy WhatsApp Brief'}
                </button>
                <button
                  type="button"
                  onClick={() => onStartConsultation({ serviceId: 'technical-assistant' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#102747] text-white hover:bg-[#147FA8]"
                >
                  Talk to AI Agent
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
