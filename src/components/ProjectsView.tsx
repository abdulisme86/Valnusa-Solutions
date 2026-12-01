import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ClipboardCheck,
  Compass,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PALAPA_PLATFORM_URL, type SiteLanguage, type WorkspaceTab } from '../types/vtba';

interface ProjectsViewProps {
  siteLang: SiteLanguage;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

const EXECUTION_PHASES = [
  {
    code: '01',
    icon: Compass,
    title: {
      en: 'Diagnostic & Baseline Scoping',
      id: 'Diagnostik & Pemetaan Awal',
    },
    summary: {
      en: 'Establish verified asset criticality, failure mode history, operating conditions, and missing field measurements before proposing hardware or retrofits.',
      id: 'Memastikan tingkat kekritisan aset, riwayat gangguan, kondisi operasi aktual, serta data lapangan yang belum lengkap sebelum mengusulkan modifikasi.',
    },
    deliverables: {
      en: ['Criticality & RCA scoping brief', 'Required site measurement checklist'],
      id: ['Ringkasan cakupan RCA & kekritisan', 'Daftar ukur parameter lapangan'],
    },
  },
  {
    code: '02',
    icon: Layers,
    title: {
      en: 'Equipment Sizing & Engineering Design',
      id: 'Seleksi Peralatan & Rekayasa Sistem',
    },
    summary: {
      en: 'Vendor-neutral hydraulic, thermal, control valve, PSV, and 4-layer skid interface engineering backed by transparent CAPEX/OPEX/TCO calculations.',
      id: 'Perhitungan hidraulik, termal, control valve, PSV, serta integrasi antarmuka skid 4-lapisan yang netral merek lengkap dengan analisis CAPEX/OPEX/TCO.',
    },
    deliverables: {
      en: ['Preliminary engineering datasheets & P&ID notes', 'Transparent ROI / TCO sensitivity table'],
      id: ['Datasheet rekayasa awal & catatan P&ID', 'Tabel sensitivitas ROI / TCO transparan'],
    },
  },
  {
    code: '03',
    icon: Wrench,
    title: {
      en: 'Pilot Deployment & Field Integration',
      id: 'Implementasi Pilot & Integrasi Lapangan',
    },
    summary: {
      en: 'Phased execution starting on high-impact bottleneck equipment—combining mechanical reliability upgrades, condition monitoring sensors, and OT-safe telemetry.',
      id: 'Eksekusi bertahap pada aset bottleneck prioritas—memadukan perbaikan keandalan mekanikal, sensor condition monitoring, dan telemetri aman jaringan OT.',
    },
    deliverables: {
      en: ['Mechanical & instrumentation tie-in coordination', 'Pilot validation gates'],
      id: ['Koordinasi tie-in mekanikal & instrumentasi', 'Kriteria validasi fase pilot'],
    },
  },
  {
    code: '04',
    icon: ClipboardCheck,
    title: {
      en: 'Commissioning, Handover & Advisory',
      id: 'Komisioning, Serah Terima & Pendampingan',
    },
    summary: {
      en: 'Verify baseline performance against design targets, formalize maintenance SOPs and CBM alert thresholds, and archive traceable documentation inside VALNUSA Workspace.',
      id: 'Memverifikasi kinerja terhadap target desain, menyusun SOP pemeliharaan dan ambang batas CBM, serta menyimpan dokumentasi di VALNUSA Workspace.',
    },
    deliverables: {
      en: ['As-commissioned baseline record & PDF reports', 'Ongoing PALAPA reliability support'],
      id: ['Catatan baseline komisioning & laporan PDF', 'Dukungan keandalan berkelanjutan PALAPA'],
    },
  },
];

export const ProjectsView: React.FC<ProjectsViewProps> = ({ siteLang, onNavigateTab }) => {
  const isId = siteLang === 'id';

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header Hero */}
        <section className="bg-[#101E3A] text-white rounded-xl p-7 sm:p-10 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
            VALNUSA PROJECTS · THINK BIG. START SMALL. BUILD TO LAST.
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            {isId
              ? 'Referensi Proyek & Kerangka Eksekusi Rekayasa'
              : 'Verified Project References & Engineering Execution'}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
            {isId
              ? 'VALNUSA menerapkan tata kelola eksekusi proyek yang terstruktur dan transparan—mulai dari diagnosa lapangan, seleksi peralatan netral merek, implementasi pilot terukur, hingga dokumentasi hasil komisioning.'
              : 'VALNUSA applies a transparent, disciplined engineering project methodology—progressing from verified field diagnostics and vendor-neutral sizing to phased pilot implementation and documented handover.'}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
            >
              {isId ? 'Ajukan Diskusi Scoping Proyek' : 'Initiate Project Scoping / RFQ'}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('calculators')}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/15 transition-colors"
            >
              <Calculator className="w-4 h-4 text-[#38BDF8]" />
              {isId ? 'Kalkulator Teknik & ROI' : 'Engineering & ROI Calculators'}
            </button>
          </div>
        </section>

        {/* Honest Verified References Status Card */}
        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-11 h-11 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Status Publikasi Referensi Proyek Terverifikasi'
                  : 'Verified Project References Policy'}
              </h2>
              <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                {isId
                  ? 'Saat ini tidak ada portofolio klien publik yang ditampilkan di halaman terbuka untuk menjaga kerahasiaan data pelanggan dan integritas teknis—VALNUSA tidak pernah mempublikasikan klaim proyek atau metrik hasil yang tidak terverifikasi. Studi metodologi rekayasa tersedia di menu Sumber Daya → Studi Kasus.'
                  : 'Public client case disclosures are only published with formal client authorization and verified post-commissioning data—VALNUSA never fabricates project claims, logos, or performance percentages. Analytical reference methodologies can be reviewed under Resources → Case Studies.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('insights')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-100 hover:border-[#1686C8]"
            >
              {isId ? 'Lihat Studi Kasus Metodologis' : 'View Reference Case Studies'}
              <ArrowRight className="w-3.5 h-3.5 text-[#1686C8]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('digital-workspace')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5 text-[#38BDF8]" />
              {isId ? 'Buka Proyek di Workspace' : 'Workspace Projects'}
            </button>
          </div>
        </section>

        {/* 4-Stage Execution Methodology */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
              {isId ? 'Metodologi Eksekusi Proyek 4-Tahap' : 'Four-Stage Project Execution Framework'}
            </h2>
            <p className="mt-1 text-sm text-[#526477] dark:text-slate-300">
              {isId
                ? 'Think Big. Start Small. Build to Last. Setiap pekerjaan rekayasa dan keandalan mengikuti gerbang verifikasi yang jelas.'
                : 'Think Big. Start Small. Build to Last. Every industrial reliability and equipment integration project follows explicit engineering verification gates.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {EXECUTION_PHASES.map((phase) => {
              const Icon = phase.icon;
              return (
                <div
                  key={phase.code}
                  className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-bold text-[#1686C8] dark:text-[#38BDF8]">
                        PHASE {phase.code}
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                      {phase.title[siteLang]}
                    </h3>
                    <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                      {phase.summary[siteLang]}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                    {phase.deliverables[siteLang].map((d) => (
                      <div key={d} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Standalone PALAPA Bridge */}
        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId
                ? 'Butuh Penjajakan Awal Sebelum Proyek Dimulai?'
                : 'Need Preliminary Technical Scoping Before Project Kickoff?'}
            </h2>
            <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-300">
              {isId
                ? 'Diskusikan kondisi peralatan, perkiraan CAPEX/OPEX, atau daftar pemeriksaan lapangan dengan Mr. Palapa.'
                : 'Scope equipment parameters, preliminary CAPEX/OPEX assumptions, and field inspection checklists directly via PALAPA (Mr. Palapa).'}
            </p>
          </div>
          <a
            href={PALAPA_PLATFORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isId ? 'Buka PALAPA' : 'Launch PALAPA'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </section>
      </div>
    </div>
  );
};
