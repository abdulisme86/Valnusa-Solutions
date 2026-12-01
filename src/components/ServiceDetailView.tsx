import React from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Cog,
  FileText,
  Network,
  Wrench,
} from 'lucide-react';
import { SERVICE_BANNER_MEDIA, SERVICE_DETAILS } from '../data/valnusaContent';
import {
  PALAPA_PLATFORM_URL,
  SERVICE_MODULES,
  type ServiceModuleId,
  type SiteLanguage,
} from '../types/vtba';

interface ServiceDetailViewProps {
  serviceId: ServiceModuleId;
  siteLang: SiteLanguage;
  onSelectServiceDetail: (id: ServiceModuleId) => void;
  onStartConsultation: (serviceId: ServiceModuleId) => void;
  onBackToServices: () => void;
}

const ICONS: Record<ServiceModuleId, React.ComponentType<{ className?: string }>> = {
  'technical-assistant': Wrench,
  'business-advisory': Briefcase,
  'iiot-digitalization': Network,
  'maintenance-reliability': Activity,
  'engineering-solutions': Cog,
};

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({
  serviceId,
  siteLang,
  onSelectServiceDetail,
  onBackToServices,
}) => {
  const service = SERVICE_MODULES.find((s) => s.id === serviceId) || SERVICE_MODULES[0];
  const detail = SERVICE_DETAILS[service.id];
  const media = SERVICE_BANNER_MEDIA[service.id];
  const Icon = ICONS[service.id];
  const isId = siteLang === 'id';

  return (
    <div className="flex-1 bg-[#F4F7FA] dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Breadcrumb & Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToServices}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isId ? 'Kembali ke Our Services' : 'Back to Our Services'}
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
            {SERVICE_MODULES.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectServiceDetail(mod.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  mod.id === service.id
                    ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                    : 'bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300 hover:border-[#1686C8]'
                }`}
              >
                {mod.shortTitle}
              </button>
            ))}
          </div>
        </div>

        {/* Service Hero Card */}
        <section className="bg-[#101E3A] text-white rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wider uppercase text-[#38BDF8]">
                <Icon className="w-4 h-4" />
                <span>VALNUSA · {service.indexLabel}</span>
              </div>
              <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
                {service.title}
              </h1>
              <p className="mt-2 text-base font-medium text-sky-100">{service.description}</p>
              <p className="mt-4 text-sm text-slate-200 leading-relaxed">
                {detail.overview[siteLang]}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#116b8e] transition-colors whitespace-nowrap"
              >
                {isId ? 'Buka PALAPA (Mr. Palapa)' : 'Open PALAPA (Mr. Palapa)'}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] bg-[#0c1d36]">
            <img
              key={service.id}
              src={media.src}
              alt={media.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90"
            />
          </div>
        </section>

        {/* Detailed Engineering Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scope & Capabilities */}
          <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Lingkup & Kapabilitas Layanan' : 'Scope & Capabilities'}
            </h2>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#526477] dark:text-slate-300">
              {service.scope.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Typical Industrial Challenges */}
          <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Tantangan Industri yang Ditangani' : 'Typical Industrial Challenges'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#526477] dark:text-slate-300">
              {detail.challenges[siteLang].map((ch) => (
                <li key={ch} className="flex items-start gap-2.5">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Proposed Approach */}
          <section className="lg:col-span-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Pendekatan Metodologis' : 'Proposed Approach'}
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-[#526477] dark:text-slate-300">
              {detail.approach[siteLang].map((step, i) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#1686C8] dark:text-[#38BDF8] mt-0.5">
                    0{i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Relevant Technologies & Solutions */}
          <section className="lg:col-span-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Teknologi & Perangkat Pendukung' : 'Relevant Technologies & Solutions'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#526477] dark:text-slate-300">
              {detail.technologies[siteLang].map((tech) => (
                <li key={tech} className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1686C8] shrink-0" />
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Potential Applications */}
          <section className="lg:col-span-4 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Aplikasi Industri' : 'Potential Applications'}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#526477] dark:text-slate-300">
              {detail.applications[siteLang].map((appItem) => (
                <li key={appItem} className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                  <span>{appItem}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Reporting & Consultation Footer Banner */}
        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-[#1686C8] dark:text-[#38BDF8] shrink-0 mt-0.5" />
            <div>
              <div className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Terintegrasi dengan Mesin AI Tunggal & Studio Laporan PDF VALNUSA'
                  : 'Connected to VALNUSA Unified Intelligence & PDF Reporting'}
              </div>
              <p className="mt-1 text-xs text-[#526477] dark:text-slate-400">
                {detail.insightRef[siteLang]}
              </p>
            </div>
          </div>

          <a
            href={PALAPA_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors whitespace-nowrap shrink-0"
          >
            {isId ? 'Buka PALAPA (Mr. Palapa)' : 'Open PALAPA (Mr. Palapa)'}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </section>
      </div>
    </div>
  );
};
