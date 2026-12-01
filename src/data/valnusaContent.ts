import type {
  IndustrySlug,
  KnowledgeCategoryId,
  PalapaDomainId,
  ServiceModuleId,
  SiteLanguage,
  SolutionId,
  TechnologyCategoryId,
} from '../types/vtba';

export interface BilingualText {
  en: string;
  id: string;
}

export const HERO_MEDIA = {
  src: '/src/assets/images/valnusa_smart_plant_hero_1795862620394.jpg',
  alt: 'Modern industrial processing facility and rotating equipment installation engineered for high reliability',
};

export const PALAPA_MEDIA = {
  src: '/src/assets/images/palapa_intelligence_core_1795862620778.jpg',
  alt: 'PALAPA (Mr. Palapa) digital twin telemetry and industrial intelligence platform architecture',
};

export const SERVICE_BANNER_MEDIA: Record<
  ServiceModuleId,
  { src: string; alt: string }
> = {
  'technical-assistant': {
    src: '/src/assets/images/service_technical_assistant_1795848525847.jpg',
    alt: 'Industrial rotating machinery diagnostic inspection with stainless steel manifolds and precision pressure gauges',
  },
  'business-advisory': {
    src: '/src/assets/images/service_business_advisory_1795848525118.jpg',
    alt: 'Executive industrial control center reviewing plant capital investment and technical performance analytics',
  },
  'iiot-digitalization': {
    src: '/src/assets/images/service_iiot_digitalization_1795848525590.jpg',
    alt: 'Smart IIoT wireless vibration sensor, digital field transmitter, and telemetry cabinet in an industrial plant',
  },
  'maintenance-reliability': {
    src: '/src/assets/images/service_maintenance_reliability_1795848526657.jpg',
    alt: 'Precision condition monitoring, vibration analyzer, and rotating pump bearing reliability inspection',
  },
  'engineering-solutions': {
    src: '/src/assets/images/service_engineering_solutions_1795848526940.jpg',
    alt: 'Modular stainless steel industrial process skid package with centrifugal pumps, control valves, and instrumentation',
  },
};

export interface ServiceDetailContent {
  id: ServiceModuleId;
  overview: BilingualText;
  challenges: { en: string[]; id: string[] };
  approach: { en: string[]; id: string[] };
  technologies: { en: string[]; id: string[] };
  applications: { en: string[]; id: string[] };
  insightRef: BilingualText;
}

export const SERVICE_DETAILS: Record<ServiceModuleId, ServiceDetailContent> = {
  'technical-assistant': {
    id: 'technical-assistant',
    overview: {
      en: 'AI-powered engineering assistance through PALAPA (Mr. Palapa at mr-palapa.ai.studio) covering cross-discipline troubleshooting, equipment calculations, and technical datasheet inspection across rotating machinery, flow control, electrical, instrumentation, and process systems.',
      id: 'Asistensi rekayasa bersama PALAPA (Mr. Palapa di mr-palapa.ai.studio) untuk konsultasi teknis lintas disiplin, troubleshooting peralatan dan proses, perhitungan teknik, serta analisis dokumen dan foto peralatan.',
    },
    challenges: {
      en: [
        'Elevated vibration, seal wear, or bearing overheating on critical rotating machinery',
        'Control valve hunting, flow instability, or piping pressure-drop bottlenecks',
        'Instrument signal drift, loop tuning anomalies, or electrical motor loading issues',
        'Incomplete equipment datasheets or fragmented root-cause evidence during shutdowns',
      ],
      id: [
        'Peningkatan vibrasi, keausan seal, atau kenaikan temperatur bearing pada rotating equipment',
        'Control valve hunting, ketidakstabilan aliran, atau hambatan pressure drop pada perpipaan',
        'Drift sinyal instrumentasi, gangguan loop kontrol, atau ketidakseimbangan beban motor listrik',
        'Data datasheet tidak lengkap atau bukti lapangan terfragmentasi saat troubleshooting',
      ],
    },
    approach: {
      en: [
        'Separate confirmed observations, user assumptions, and unverified diagnostic hypotheses',
        'Evaluate symptoms across Component -> Equipment -> Process -> System levels',
        'Identify exact field measurements required before invasive equipment disassembly',
      ],
      id: [
        'Memisahkan fakta terverifikasi, asumsi operasi, dan hipotesis teknis secara disiplin',
        'Menganalisis gejala dari level Komponen -> Peralatan -> Proses -> Sistem pabrik',
        'Menentukan parameter pengukuran lapangan yang wajib diverifikasi sebelum pembongkaran',
      ],
    },
    technologies: {
      en: [
        'Multimodal datasheet, P&ID excerpt, and equipment photo inspection',
        'Multi-equipment engineering sizing & energy calculation workbench',
        'Cross-discipline engineering standards reference framework (API, ASME, ISO, IEC, ISA)',
      ],
      id: [
        'Inspeksi multimodal datasheet, P&ID, dan foto peralatan industri',
        'Kalkulator rekayasa hidraulik, termal, valve, PSV, dan konsumsi energi',
        'Kerangka referensi standar rekayasa (API, ASME, ISO, IEC, ISA)',
      ],
    },
    applications: {
      en: [
        'Pumps, compressors, fans, turbines, motors, and gearboxes',
        'Control valves, isolation valves, heat exchangers, and utility headers',
        'PLC/DCS/SCADA loops, field transmitters, and MCC/VFD drives',
      ],
      id: [
        'Pompa, kompresor, blower, turbin, motor listrik, dan gearbox',
        'Control valve, isolation valve, heat exchanger, dan jaringan utilitas',
        'Loop PLC/DCS/SCADA, transmitter lapangan, serta sistem MCC dan VFD',
      ],
    },
    insightRef: {
      en: 'Supports generation of formal Engineering Troubleshooting and Technical Advisory PDF Reports inside VALNUSA Workspace.',
      id: 'Mendukung pembuatan Laporan PDF Engineering Troubleshooting dan Technical Advisory di dalam VALNUSA Workspace.',
    },
  },
  'business-advisory': {
    id: 'business-advisory',
    overview: {
      en: 'Objective commercial and strategic advisory translating engineering improvements and industrial technology investments into verifiable CAPEX, OPEX, Payback, ROI, NPV, and risk-aware business cases.',
      id: 'Konsultasi bisnis dan komersial objektif yang menerjemahkan peningkatan teknik dan teknologi industri menjadi evaluasi CAPEX, OPEX, Payback, ROI, NPV, dan kelayakan investasi yang transparan.',
    },
    challenges: {
      en: [
        'Justifying predictive maintenance, automation, or energy retrofits to executive finance committees',
        'Separating direct cash maintenance/energy savings from non-cash avoided production loss assumptions',
        'Evaluating investment resilience across conservative, moderate, and optimistic utilization scenarios',
      ],
      id: [
        'Menyusun justifikasi investasi predictive maintenance, otomasi, atau efisiensi energi bagi manajemen',
        'Memisahkan penghematan kas langsung dari potensi nilai produksi yang terselamatkan (avoided loss)',
        'Menguji sensitivitas investasi pada skenario konservatif, moderat, dan optimis',
      ],
    },
    approach: {
      en: [
        'Define explicit plain-text formulas, input assumptions, and accounting boundaries with zero double counting',
        'Progress decisions cleanly through Preliminary Assessment -> Feasibility -> Pilot -> Full Investment Approval',
        'Quantify total cost of ownership (TCO) over defined equipment lifecycles and WACC horizons',
      ],
      id: [
        'Menyusun formula perhitungan terbuka dengan batasan akuntansi yang jelas tanpa penghitungan ganda',
        'Menetapkan tahapan keputusan terstruktur dari Kajian Awal -> Studi Kelayakan -> Pilot -> Persetujuan Investasi',
        'Menghitung Total Cost of Ownership (TCO) sepanjang umur proyek dan tingkat diskonto yang disepakati',
      ],
    },
    technologies: {
      en: [
        'Interactive CAPEX / OPEX / ROI / NPV / IRR / TCO financial workbench',
        'Multi-scenario downtime and contribution margin sensitivity modeling',
        'Formal Technical & Business Feasibility PDF Report composer',
      ],
      id: [
        'Kalkulator interaktif CAPEX / OPEX / ROI / NPV / IRR / TCO',
        'Pemodelan sensitivitas downtime dan margin kontribusi multi-skenario',
        'Penyusun Laporan PDF Studi Kelayakan Teknis & Bisnis formal',
      ],
    },
    applications: {
      en: [
        'Online condition monitoring and IIoT investment evaluations',
        'VFD, motor, pump, and utility energy-efficiency capital projects',
        'Equipment upgrade vs. replacement lifecycle cost comparisons',
      ],
      id: [
        'Evaluasi investasi online condition monitoring dan sensor IIoT',
        'Proyek efisiensi energi VFD, motor, pompa, dan sistem utilitas',
        'Perbandingan biaya siklus hidup antara upgrade sistem dan penggantian aset',
      ],
    },
    insightRef: {
      en: 'Outputs directly feed Technical & Business Feasibility Reports and Industrial Technology Investment Reports.',
      id: 'Hasil analisis dapat langsung disusun menjadi Laporan PDF Kelayakan Teknis & Bisnis maupun Laporan Investasi Teknologi.',
    },
  },
  'iiot-digitalization': {
    id: 'iiot-digitalization',
    overview: {
      en: 'Vendor-neutral evaluation and integration architecture for Industrial IoT, smart sensors, plant data historians, PLC/SCADA connectivity, and industrial AI readiness.',
      id: 'Evaluasi teknologi secara netral dan perancangan arsitektur untuk Industrial IoT, smart sensor, integrasi data PLC/SCADA, historian, serta penerapan analitik dan AI industri.',
    },
    challenges: {
      en: [
        'Selecting between wireless IIoT sensors, wired online protection systems, and route-based inspections',
        'Integrating brownfield PLC/SCADA telemetry safely without risking OT control network integrity',
        'Avoiding data overload by aligning sensor sampling rates and KPIs to actual asset failure modes',
      ],
      id: [
        'Memilih antara sensor IIoT nirkabel, sistem proteksi kabel, atau inspeksi rute berkala',
        'Menghubungkan data PLC/SCADA brownfield ke platform analitik tanpa mengganggu stabilitas kontrol OT',
        'Menyelaraskan frekuensi sampling sensor dan analitik dengan mode kegagalan aset yang sebenarnya',
      ],
    },
    approach: {
      en: [
        'Map target failure modes and physical measurands before recommending sensor hardware or gateways',
        'Design phased pilot-to-plant rollouts with explicit OT/IT segmentation and validation gates',
        'Clarify what sensors measure directly versus what requires spectrum, waveform, or process context',
      ],
      id: [
        'Memetakan mode kegagalan dan besaran fisik sebelum menentukan spesifikasi sensor dan gateway',
        'Merancang implementasi bertahap berbasis pilot dengan pemisahan jaringan OT/IT dan kriteria validasi',
        'Membedakan pengukuran langsung sensor dari inferensi analitik yang membutuhkan konteks proses',
      ],
    },
    technologies: {
      en: [
        'Triaxial vibration, ultrasonic, temperature, pressure, and electrical telemetry evaluation',
        'OPC UA / Modbus / MQTT edge gateway and time-series historian architectures',
        'AI-assisted anomaly screening and condition-based alerting workflows',
      ],
      id: [
        'Evaluasi telemetri vibrasi triaksial, ultrasonik, temperatur, tekanan, dan arus motor',
        'Arsitektur gateway OPC UA / Modbus / MQTT dan time-series historian',
        'Alur deteksi anomali dan peringatan berbasis kondisi yang terhubung ke tim pemeliharaan',
      ],
    },
    applications: {
      en: [
        'Critical rotating equipment fleets across mining, palm oil, cement, and utilities',
        'Remote utility monitoring (water, steam, compressed air, substation power quality)',
        'OEE visibility and digital engineering record keeping',
      ],
      id: [
        'Aset rotating equipment kritis di pertambangan, kelapa sawit, semen, dan utilitas',
        'Pemantauan jaringan utilitas (air proses, uap, udara tekan, dan kualitas daya)',
        'Visibilitas OEE dan integrasi data operasi pabrik secara terpusat',
      ],
    },
    insightRef: {
      en: 'Supports structured Technology Evaluation Reports comparing technical fit, limitations, and phased implementation costs.',
      id: 'Mendukung pembuatan Laporan PDF Technology Evaluation yang membandingkan kesesuaian teknis, keterbatasan, dan tahapan biaya.',
    },
  },
  'maintenance-reliability': {
    id: 'maintenance-reliability',
    overview: {
      en: 'Structured asset reliability improvement combining Failure Analysis, Root Cause Analysis (RCA), FMEA/RCM principles, predictive maintenance strategy, and maintenance cost optimization.',
      id: 'Peningkatan keandalan aset terstruktur yang memadukan Failure Analysis, Root Cause Analysis (RCA), prinsip FMEA/RCM, strategi predictive maintenance, serta optimasi biaya pemeliharaan.',
    },
    challenges: {
      en: [
        'Recurring unplanned downtime and repeat mechanical seal, bearing, or coupling failures',
        'Over-maintained low-criticality assets paired with under-monitored bottleneck equipment',
        'Lack of standardized RCA and inspection checklists across maintenance and operations shifts',
      ],
      id: [
        'Downtime tak terencana yang berulang akibat kerusakan seal, bearing, atau kopling',
        'Pemeliharaan berlebih pada aset non-kritis sementara bottleneck utama kurang terpantau',
        'Belum seragamnya metode RCA dan inspeksi kondisi di antara tim operasi dan pemeliharaan',
      ],
    },
    approach: {
      en: [
        'Establish asset criticality ranking before assigning Run-to-Failure, PM, or PdM/CBM tasks',
        'Construct testable 5-Why and FMEA hypotheses backed by physical inspection and oil/vibration trends',
        'Link reliability improvements directly to MTBF, availability, and lifecycle maintenance spend',
      ],
      id: [
        'Menetapkan pemeringkatan kekritisan aset sebelum menentukan strategi RTF, PM, atau PdM/CBM',
        'Menyusun hipotesis 5-Why dan FMEA yang dapat diuji melalui inspeksi fisik dan tren kondisi',
        'Menghubungkan peningkatan keandalan langsung dengan MTBF, ketersediaan unit, dan biaya pemeliharaan',
      ],
    },
    technologies: {
      en: [
        'Vibration spectrum/waveform, infrared thermography, tribology/oil analysis, and ultrasound alignment',
        'RCM task selection and PM interval optimization frameworks',
        'Equipment Condition & Failure Analysis PDF reporting',
      ],
      id: [
        'Analisis spektrum vibrasi, termografi inframerah, analisis pelumas, dan ultrasonik industri',
        'Kerangka seleksi tugas RCM dan optimasi interval preventive maintenance',
        'Pelaporan PDF Equipment Condition Assessment dan Failure Analysis',
      ],
    },
    applications: {
      en: [
        'Chronic bad-actor equipment reliability turnaround programs',
        'Plant turnaround / shutdown scope prioritization',
        'Transitioning from reactive firefighting to condition-based asset management',
      ],
      id: [
        'Program penanganan bad-actor equipment yang sering mengalami kegagalan berulang',
        'Prioritisasi lingkup pekerjaan saat plant turnaround / shutdown',
        'Transformasi dari pemeliharaan reaktif menuju manajemen aset berbasis kondisi',
      ],
    },
    insightRef: {
      en: 'Generates Maintenance & Reliability Assessment and Failure Analysis PDF Reports for engineering sign-off.',
      id: 'Menghasilkan Laporan PDF Maintenance & Reliability Assessment dan Failure Analysis untuk peninjauan tim teknik.',
    },
  },
  'engineering-solutions': {
    id: 'engineering-solutions',
    overview: {
      en: 'End-to-end engineering improvement, system integration, process debottlenecking, and equipment upgrade planning connecting plant physics with actionable project execution.',
      id: 'Pengembangan solusi teknik terpadu, integrasi sistem, optimasi proses, serta perencanaan peningkatan peralatan pabrik dari kajian teknis hingga kesiapan implementasi.',
    },
    challenges: {
      en: [
        'System-level bottlenecks where individual equipment meets spec but overall plant throughput suffers',
        'High throttling losses or poor load sharing across parallel pumps, fans, or compressors',
        'Coordinating mechanical, electrical, instrumentation, and commercial requirements for plant upgrades',
      ],
      id: [
        'Bottleneck tingkat sistem di mana peralatan tunggal memenuhi spesifikasi namun kapasitas pabrik tertahan',
        'Kerugian energi akibat throttling atau distribusi beban yang tidak seimbang antar unit paralel',
        'Koordinasi aspek mekanikal, elektrikal, instrumentasi, dan komersial dalam proyek peningkatan fasilitas',
      ],
    },
    approach: {
      en: [
        'Audit baseline process operating envelopes against original design curves and system resistance',
        'Compare practical modification options (impeller trim, VFD retrofit, control tuning, piping reconfiguration)',
        'Deliver a phased implementation roadmap covering engineering review, commissioning checks, and KPI tracking',
      ],
      id: [
        'Membandingkan kondisi operasi aktual terhadap kurva desain dan karakteristik resistansi sistem',
        'Mengevaluasi opsi perbaikan praktis (penyesuaian impeller, VFD, tuning kontrol, atau modifikasi perpipaan)',
        'Menyusun peta jalan implementasi bertahap mencakup kajian teknik, komisioning, dan pengukuran KPI',
      ],
    },
    technologies: {
      en: [
        'Integrated engineering & financial calculation models',
        'Cross-discipline system integration and commissioning readiness checklists',
        'Complete Technical & Business Feasibility PDF reporting',
      ],
      id: [
        'Pemodelan terpadu perhitungan teknik dan finansial',
        'Integrasi sistem lintas disiplin dan daftar periksa kesiapan komisioning',
        'Pelaporan PDF Technical Advisory dan Feasibility lengkap',
      ],
    },
    applications: {
      en: [
        'Process debottlenecking and hydraulic/thermal system balancing',
        'Cooling water, boiler feed, compressed air, and industrial utility upgrades',
        'Brownfield modernization and automation retrofit coordination',
      ],
      id: [
        'Debottlenecking proses dan penyeimbangan sistem hidraulik maupun termal',
        'Peningkatan sistem air pendingin, air umpan boiler, udara tekan, dan utilitas pabrik',
        'Koordinasi modernisasi fasilitas eksisting dan retrofit sistem otomasi',
      ],
    },
    insightRef: {
      en: 'Connects directly with the Engineering & ROI Workbench and formal PDF Report Studio.',
      id: 'Terhubung langsung dengan kalkulator Engineering & ROI serta studio pembuatan laporan PDF formal.',
    },
  },
};

/* ============================================================================
 * 1. PALAPA — 6 UNIFIED INTELLIGENCE DOMAINS
 * ========================================================================== */
export interface PalapaDomainMeta {
  id: PalapaDomainId;
  code: string;
  title: BilingualText;
  shortTitle: BilingualText;
  description: BilingualText;
  defaultMode: 'assistant' | 'advisor' | 'business' | 'integrated';
  mappedService: ServiceModuleId;
  samplePrompts: { title: BilingualText; industry: string; prompt: string }[];
}

export const PALAPA_DOMAINS: PalapaDomainMeta[] = [
  {
    id: 'engineering',
    code: '01',
    title: { en: 'Engineering Intelligence', id: 'Kecerdasan Rekayasa Teknik' },
    shortTitle: { en: 'Engineering', id: 'Engineering' },
    description: {
      en: 'Mechanical, rotating equipment, piping, thermal, electrical, and process sizing & troubleshooting.',
      id: 'Mekanikal, rotating equipment, perpipaan, termal, elektrikal, dan kalkulasi proses.',
    },
    defaultMode: 'assistant',
    mappedService: 'technical-assistant',
    samplePrompts: [
      {
        title: {
          en: 'Centrifugal Pump Cavitation & Seal Failure (85 °C)',
          id: 'Kavitasi Pompa Sentrifugal & Kerusakan Seal (85 °C)',
        },
        industry: 'Chemical & Petrochemical',
        prompt:
          'Our centrifugal transfer pump handling hot process fluid at 85 C experiences recurring mechanical seal leaks every 6 weeks along with high-frequency vibration near the suction flange. Walk through possible root causes, required field measurements to verify NPSHa vs NPSHr, and practical corrective options.',
      },
      {
        title: {
          en: 'Shell & Tube Fouling & Thermal Duty Check',
          id: 'Evaluasi Fouling & Beban Termal Heat Exchanger',
        },
        industry: 'Oil & Gas',
        prompt:
          'How do we differentiate shell-side fouling from tube-side bypass or low cooling water flow when process outlet temperature drifts upward by 9 C on a shell-and-tube exchanger?',
      },
    ],
  },
  {
    id: 'technology',
    code: '02',
    title: { en: 'Industrial Technology Intelligence', id: 'Kecerdasan Teknologi Industri' },
    shortTitle: { en: 'Industrial Tech', id: 'Teknologi' },
    description: {
      en: 'Vendor-neutral evaluation of condition monitoring sensors, instrumentation, skids, and industrial hardware.',
      id: 'Evaluasi netral sensor pemantauan kondisi, instrumentasi lapangan, dan sistem teknologi industri.',
    },
    defaultMode: 'integrated',
    mappedService: 'iiot-digitalization',
    samplePrompts: [
      {
        title: {
          en: 'Wireless Triaxial IIoT vs. Route-Based Vibration Monitoring',
          id: 'Sensor Vibrasi IIoT Nirkabel vs. Inspeksi Rute',
        },
        industry: 'Mining & Mineral Processing',
        prompt:
          'We operate 18 critical slurry and process pumps in a mineral concentrator plant. Evaluate the technical suitability, sampling frequency limitations, and phased pilot roadmap for wireless triaxial IIoT sensors versus handheld route vibration collection.',
      },
    ],
  },
  {
    id: 'reliability',
    code: '03',
    title: { en: 'Maintenance & Reliability Intelligence', id: 'Pemeliharaan & Keandalan Aset' },
    shortTitle: { en: 'Reliability', id: 'Keandalan' },
    description: {
      en: 'RCA, FMEA/RCM frameworks, CBM triggers, bearing/seal diagnostics, and MTBF improvement.',
      id: 'RCA, kerangka FMEA/RCM, ambang batas CBM, diagnostik bearing/seal, dan peningkatan MTBF.',
    },
    defaultMode: 'advisor',
    mappedService: 'maintenance-reliability',
    samplePrompts: [
      {
        title: {
          en: 'Chronic Bearing Overheating & Bad-Actor RCA Plan',
          id: 'Rencana RCA Overheating Bearing Berulang',
        },
        industry: 'Cement',
        prompt:
          'Design a structured Level 1-to-Level 4 diagnostic and RCM inspection plan for a kiln ID fan showing elevated NDE bearing temperatures and rising broadband vibration during summer peak load.',
      },
    ],
  },
  {
    id: 'automation',
    code: '04',
    title: { en: 'Automation & Digitalization Intelligence', id: 'Otomasi & Digitalisasi Pabrik' },
    shortTitle: { en: 'Automation', id: 'Otomasi' },
    description: {
      en: 'Control valves, VFDs, PLC/DCS/SCADA telemetry, OPC UA/MQTT historians, and OT/IT integration.',
      id: 'Control valve, VFD, telemetri PLC/DCS/SCADA, historian OPC UA/MQTT, dan integrasi OT/IT.',
    },
    defaultMode: 'integrated',
    mappedService: 'iiot-digitalization',
    samplePrompts: [
      {
        title: {
          en: 'Control Valve Hunting & Loop Stability Audit',
          id: 'Audit Stabilitas Loop & Control Valve Hunting',
        },
        industry: 'Fertilizer',
        prompt:
          'Explain the engineering checks required when a globe control valve exhibits hunting below 20% opening in a steam heating loop, covering Cv turndown, installed characteristic, and PID tuning.',
      },
    ],
  },
  {
    id: 'business',
    code: '05',
    title: { en: 'Business & Strategic Advisory', id: 'Konsultasi Bisnis & Strategis' },
    shortTitle: { en: 'Business Advisory', id: 'Bisnis' },
    description: {
      en: 'CAPEX/OPEX structures, ROI/NPV/IRR/TCO modeling, executive feasibility, and capital prioritization.',
      id: 'Struktur CAPEX/OPEX, pemodelan ROI/NPV/IRR/TCO, kelayakan eksekutif, dan prioritisasi investasi.',
    },
    defaultMode: 'business',
    mappedService: 'business-advisory',
    samplePrompts: [
      {
        title: {
          en: 'VFD Retrofit CAPEX/OPEX & Sensitivity Business Case',
          id: 'Studi Kelayakan CAPEX/OPEX Retrofit VFD',
        },
        industry: 'Palm Oil Processing',
        prompt:
          'Structure an executive CAPEX/OPEX and Total Cost of Ownership evaluation framework for retrofitting Variable Frequency Drives (VFDs) on throttled cooling water pumps without double counting savings.',
      },
    ],
  },
  {
    id: 'research',
    code: '06',
    title: { en: 'Research, Analysis & Decision Support', id: 'Riset, Analisis & Dukungan Keputusan' },
    shortTitle: { en: 'Decision Support', id: 'Keputusan' },
    description: {
      en: 'Multi-criteria trade-off matrices, technology readiness checks, pilot-gate criteria, and risk framing.',
      id: 'Matriks evaluasi multi-kriteria, kesiapan teknologi, gerbang keputusan pilot, dan mitigasi risiko.',
    },
    defaultMode: 'integrated',
    mappedService: 'engineering-solutions',
    samplePrompts: [
      {
        title: {
          en: 'Stage-Gate Pilot Criteria for Brownfield Plant Upgrade',
          id: 'Kriteria Stage-Gate Pilot Modernisasi Pabrik',
        },
        industry: 'Power Generation & Energy',
        prompt:
          'Outline concrete Preliminary -> Feasibility -> Pilot -> Full Investment gate conditions for upgrading auxiliary rotating equipment controls and condition monitoring across a captive power plant.',
      },
    ],
  },
];

/* ============================================================================
 * 2. SOLUTIONS — 6 CORE PILLARS WITH FULL DETAIL PAGES
 * ========================================================================== */
export interface SolutionPillarDetail {
  id: SolutionId;
  indexLabel: string;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  overview: BilingualText;
  challenges: { en: string[]; id: string[] };
  approach: { en: string[]; id: string[] };
  capabilities: { en: string[]; id: string[] };
  relevantProducts: { en: string[]; id: string[] };
  applicableTechnologies: { en: string[]; id: string[] };
  applications: { en: string[]; id: string[] };
  businessValue: { en: string[]; id: string[] };
  targetService: ServiceModuleId;
  bannerSrc: string;
}

export const SOLUTION_PILLARS: SolutionPillarDetail[] = [
  {
    id: 'engineering-solutions',
    indexLabel: '01',
    category: { en: 'Core Pillar 01', id: 'Pilar Solusi 01' },
    title: { en: 'Engineering Solutions', id: 'Solusi Rekayasa Teknik' },
    summary: {
      en: 'System integration, hydraulic/thermal debottlenecking, and equipment upgrade engineering from root diagnosis to commissioning.',
      id: 'Integrasi sistem, debottlenecking hidraulik dan termal, serta peningkatan peralatan dari diagnosis hingga komisioning.',
    },
    overview: {
      en: 'VALNUSA Engineering Solutions bridge mechanical, process, piping, thermal, and electrical disciplines so plant upgrades deliver verified throughput, energy efficiency, and operational stability.',
      id: 'Solusi Rekayasa VALNUSA menghubungkan disiplin mekanikal, proses, perpipaan, termal, dan elektrikal agar proyek peningkatan fasilitas menghasilkan kapasitas, efisiensi energi, dan stabilitas operasi yang terukur.',
    },
    challenges: {
      en: [
        'System-wide capacity bottlenecks caused by mismatched pump curves, fouled exchangers, or high piping pressure losses',
        'Excessive electrical consumption from constant-speed pumps and fans throttled by control valves',
        'Fragmented coordination between equipment vendors, piping modifications, and control logic updates',
      ],
      id: [
        'Bottleneck kapasitas akibat ketidakcocokan kurva pompa, fouling penukar panas, atau rugi tekanan perpipaan',
        'Pemborosan energi listrik akibat pompa/fan kecepatan tetap yang dicekik oleh control valve',
        'Koordinasi yang terpisah antara pemasok peralatan, modifikasi pipa, dan pembaruan logika kontrol',
      ],
    },
    approach: {
      en: [
        'Establish verified baseline operating envelopes using site instrumentation and deterministic calculations',
        'Compare targeted mechanical/hydraulic modifications vs. control & VFD retrofits cleanly',
        'Deliver modular engineering packages and stage-gate commissioning verification checklists',
      ],
      id: [
        'Menetapkan baseline kondisi operasi aktual dengan instrumentasi lapangan dan perhitungan deterministik',
        'Membandingkan opsi modifikasi mekanikal/hidraulik terhadap retrofit kontrol dan VFD secara objektif',
        'Menyediakan paket rekayasa modular serta daftar periksa verifikasi komisioning bertahap',
      ],
    },
    capabilities: {
      en: [
        'Pump hydraulic & NPSH system audits',
        'Thermal duty & heat exchanger sizing checks',
        'Control valve Cv/Kv & PSV relief screening',
        'Modular process & utility skid architecture',
      ],
      id: [
        'Audit hidraulik pompa & margin NPSH sistem',
        'Evaluasi beban termal & sizing heat exchanger',
        'Sizing Cv/Kv control valve & skrining PSV',
        'Arsitektur paket skid proses & utilitas modular',
      ],
    },
    relevantProducts: {
      en: [
        'Centrifugal & Multistage Process Pumps',
        'Shell & Tube / Plate Heat Exchangers',
        'Pneumatic Control Valves & Actuators',
        'Modular Booster & Utility Skid Packages',
      ],
      id: [
        'Pompa Sentrifugal & Multistage Proses',
        'Heat Exchanger Shell & Tube / Plate',
        'Control Valve Pneumatik & Aktuator',
        'Paket Skid Booster & Utilitas Modular',
      ],
    },
    applicableTechnologies: {
      en: [
        'Digital Engineering & Hydraulic Simulation',
        'VFD Energy Optimization & Pump Affinity Control',
        'Smart Instrumentation & Flow Telemetry',
      ],
      id: [
        'Digital Engineering & Simulasi Hidraulik',
        'Optimasi Energi VFD & Kontrol Afinitas Pompa',
        'Instrumentasi Cerdas & Telemetri Aliran',
      ],
    },
    applications: {
      en: [
        'Cooling water & boiler feed pumping headers',
        'Process heating, quenching, and heat recovery loops',
        'Compressed air generation and header balancing',
      ],
      id: [
        'Jaringan pompa air pendingin & air umpan boiler',
        'Sistem pemanasan proses dan pemulihan energi panas',
        'Generasi dan distribusi udara tekan pabrik',
      ],
    },
    businessValue: {
      en: [
        'Lower specific energy consumption (kWh/m³ or kWh/ton) verified prior to procurement',
        'Reduced chronic mechanical stress caused by off-BEP operation',
        'Clear CAPEX vs. TCO visibility for executive investment approval',
      ],
      id: [
        'Penurunan konsumsi energi spesifik yang divalidasi sebelum pengadaan',
        'Pengurangan stres mekanikal akibat operasi jauh dari titik BEP',
        'Transparansi CAPEX vs. TCO bagi persetujuan investasi manajemen',
      ],
    },
    targetService: 'engineering-solutions',
    bannerSrc: SERVICE_BANNER_MEDIA['engineering-solutions'].src,
  },
  {
    id: 'maintenance-reliability',
    indexLabel: '02',
    category: { en: 'Core Pillar 02', id: 'Pilar Solusi 02' },
    title: { en: 'Maintenance & Reliability', id: 'Pemeliharaan & Keandalan Aset' },
    summary: {
      en: 'Bad-actor asset elimination, structured RCA/FMEA/RCM governance, and condition-based maintenance strategies.',
      id: 'Penanganan aset bermasalah berulang, tata kelola RCA/FMEA/RCM, dan strategi pemeliharaan berbasis kondisi.',
    },
    overview: {
      en: 'We help maintenance and reliability leaders shift from reactive firefighting to structured, evidence-driven asset integrity anchored in ISO 55000, RCM, and multi-parameter condition monitoring.',
      id: 'Kami membantu tim pemeliharaan dan keandalan bertransformasi dari pola reaktif menuju integritas aset berbasis bukti yang selaras dengan prinsip ISO 55000, RCM, dan pemantauan kondisi multi-parameter.',
    },
    challenges: {
      en: [
        'Repeat failures of mechanical seals, rolling-element bearings, and shaft couplings on critical units',
        'Preventive maintenance schedules consuming technician hours without preventing sudden outages',
        'Inability to isolate root physical causes from secondary failure symptoms during teardowns',
      ],
      id: [
        'Kegagalan berulang pada mechanical seal, bearing, dan kopling unit kritis pabrik',
        'Jadwal preventive maintenance menyita jam kerja tanpa mencegah gangguan mendadak',
        'Kesulitan memisahkan akar masalah fisik dari kerusakan sekunder saat pembongkaran',
      ],
    },
    approach: {
      en: [
        'Rank asset criticality across safety, bottleneck throughput, and maintenance cost',
        'Distinguish Level 1 direct measurements from Level 4 confirmed teardown root causes',
        'Align PM intervals and CBM thresholds directly with verified failure progression physics',
      ],
      id: [
        'Menetapkan peringkat kekritisan aset berdasarkan keselamatan, kapasitas produksi, dan biaya',
        'Memisahkan pengukuran langsung (Level 1) dari diagnosis fisik terkonfirmasi (Level 4)',
        'Menyelaraskan interval PM dan ambang CBM dengan karakteristik mekanisme kegagalan',
      ],
    },
    capabilities: {
      en: [
        'Structured 5-Why & Fault Tree RCA',
        'FMEA & RCM task selection matrices',
        'Bad-actor asset recovery programs',
        'Turnaround & shutdown scope optimization',
      ],
      id: [
        'RCA 5-Why & Fault Tree terstruktur',
        'Matriks seleksi tugas FMEA & RCM',
        'Program pemulihan aset bad-actor',
        'Prioritisasi lingkup turnaround & shutdown',
      ],
    },
    relevantProducts: {
      en: [
        'Online Vibration & Bearing Temperature Sensors',
        'Process Pressure & Differential Strainer Gauges',
        'Mechanical Seal Support & Filtration Skids',
      ],
      id: [
        'Sensor Vibrasi Online & Temperatur Bearing',
        'Instrumen Tekanan & Diferensial Saringan',
        'Skid Filtrasi & Sistem Pendukung Mechanical Seal',
      ],
    },
    applicableTechnologies: {
      en: [
        'Condition Monitoring (Vibration, Ultrasound, Thermography, Oil)',
        'Predictive Maintenance & Anomaly Alerting',
        'Equipment Health Scoring & Failure Mode Libraries',
      ],
      id: [
        'Pemantauan Kondisi (Vibrasi, Ultrasonik, Termografi, Oli)',
        'Analitik Pemeliharaan Prediktif & Peringatan Dini',
        'Skoring Kesehatan Aset & Pustaka Mode Kegagalan',
      ],
    },
    applications: {
      en: [
        'Slurry pumps, crushers, mills, and kiln drives',
        'Steam turbines, centrifugal compressors, and boiler feed pumps',
        'Critical cooling tower fans and induced/forced draft blowers',
      ],
      id: [
        'Pompa slurry, crusher, grinding mill, dan penggerak kiln',
        'Turbin uap, kompresor sentrifugal, dan pompa umpan boiler',
        'Fan menara pendingin dan blower industri kritis',
      ],
    },
    businessValue: {
      en: [
        'Higher Mean Time Between Failures (MTBF) on plant bottleneck assets',
        'Reduction in emergency spare parts air-freight and overtime repair expenses',
        'Defensible turnaround scopes based on actual asset condition evidence',
      ],
      id: [
        'Peningkatan Mean Time Between Failures (MTBF) pada aset penentu produksi',
        'Penurunan biaya suku cadang darurat dan jam lembur perbaikan',
        'Lingkup pekerjaan shutdown yang dapat dipertanggungjawabkan secara teknis',
      ],
    },
    targetService: 'maintenance-reliability',
    bannerSrc: SERVICE_BANNER_MEDIA['maintenance-reliability'].src,
  },
  {
    id: 'industrial-technology',
    indexLabel: '03',
    category: { en: 'Core Pillar 03', id: 'Pilar Solusi 03' },
    title: { en: 'Industrial Technology', id: 'Teknologi Industri' },
    summary: {
      en: 'Vendor-neutral technology evaluation, sensor selection, smart instrumentation, and technical readiness governance.',
      id: 'Evaluasi teknologi secara netral, pemilihan sensor, instrumentasi cerdas, dan kesiapan implementasi industri.',
    },
    overview: {
      en: 'Before committing capital to new sensors, diagnostics, or process technologies, VALNUSA provides objective physics-based evaluation covering measurement boundaries, hazardous area ratings, and integration complexity.',
      id: 'Sebelum berinvestasi pada sensor, perangkat diagnostik, atau teknologi proses baru, VALNUSA menyediakan evaluasi objektif berbasis fisika mencakup batas pengukuran, sertifikasi area berbahaya, dan kompleksitas integrasi.',
    },
    challenges: {
      en: [
        'Vendor claims overpromising universal fault detection from single-parameter sensors',
        'Selecting equipment rated appropriately for high-temperature, corrosive, dusty, or Ex/ATEX zones',
        'Lack of clear pilot acceptance KPIs when comparing competing industrial hardware options',
      ],
      id: [
        'Klaim berlebihan bahwa satu jenis sensor mampu mendeteksi seluruh mode kegagalan mesin',
        'Memilih perangkat yang sesuai untuk lingkungan bersuhu tinggi, korosif, berdebu, atau area Ex',
        'Ketiadaan indikator keberhasilan pilot yang terukur saat membandingkan opsi teknologi',
      ],
    },
    approach: {
      en: [
        'Map target failure modes to direct physical measurands and signal-processing requirements',
        'Verify environmental protection (IP rating, Ex classification, temperature limits, mounting access)',
        'Define pilot validation criteria before authorizing multi-asset plant rollouts',
      ],
      id: [
        'Memetakan mode kegagalan target terhadap besaran fisik terukur dan kebutuhan pemrosesan sinyal',
        'Memverifikasi ketahanan lingkungan (IP rating, zona Ex, batas suhu, dan akses pemasangan)',
        'Menetapkan kriteria validasi pilot sebelum memperluas implementasi ke seluruh pabrik',
      ],
    },
    capabilities: {
      en: [
        'Technology suitability & limitation audits',
        'Sensor & field instrumentation specification review',
        'Pilot-to-scale technical acceptance protocols',
      ],
      id: [
        'Audit kesesuaian & batasan teknis teknologi',
        'Peninjauan spesifikasi sensor & instrumentasi lapangan',
        'Protokol penerimaan teknis dari tahap pilot ke skala pabrik',
      ],
    },
    relevantProducts: {
      en: [
        'Triaxial Vibration & Temperature Transmitters',
        'Process Flow, Pressure & Level Instrumentation',
        'Industrial Analytical & Gas Detection Instruments',
      ],
      id: [
        'Transmitter Vibrasi Triaksial & Temperatur',
        'Instrumentasi Aliran, Tekanan & Level Proses',
        'Instrumen Analitik & Deteksi Gas Industri',
      ],
    },
    applicableTechnologies: {
      en: [
        'Condition Monitoring & Signal Acquisition',
        'IIoT Edge Gateways & Industrial Wireless',
        'Digital Twin & Engineering Verification Models',
      ],
      id: [
        'Condition Monitoring & Akuisisi Sinyal',
        'Gateway Edge IIoT & Komunikasi Nirkabel Industri',
        'Digital Twin & Model Verifikasi Rekayasa',
      ],
    },
    applications: {
      en: [
        'Hazardous chemical, oil & gas, and fertilizer process units',
        'Remote mining conveyors, crushers, and tailings pumps',
        'High-temperature cement kiln and power utility assets',
      ],
      id: [
        'Unit proses kimia, migas, dan pupuk dengan klasifikasi area berbahaya',
        'Konveyor tambang jarak jauh, crusher, dan pompa slurry/tailing',
        'Aset bersuhu tinggi pada kiln semen dan utilitas pembangkit',
      ],
    },
    businessValue: {
      en: [
        'Eliminates sunk capital on mismatched monitoring or automation hardware',
        'De-risks procurement through transparent pilot validation gates',
        'Protects site engineering teams with vendor-neutral technical specifications',
      ],
      id: [
        'Menghindari investasi sia-sia pada perangkat keras yang tidak cocok dengan masalah lapangan',
        'Mengurangi risiko pengadaan melalui gerbang validasi pilot yang terukur',
        'Mendukung tim rekayasa dengan spesifikasi teknis yang netral dan objektif',
      ],
    },
    targetService: 'iiot-digitalization',
    bannerSrc: SERVICE_BANNER_MEDIA['technical-assistant'].src,
  },
  {
    id: 'digitalization-iiot',
    indexLabel: '04',
    category: { en: 'Core Pillar 04', id: 'Pilar Solusi 04' },
    title: { en: 'Digitalization & IIoT', id: 'Digitalisasi & IIoT Industri' },
    summary: {
      en: 'Safe OT/IT connectivity, brownfield sensor telemetry, time-series historians, and industrial AI workflow readiness.',
      id: 'Konektivitas OT/IT yang aman, telemetri sensor brownfield, historian data, dan kesiapan alur kerja AI industri.',
    },
    overview: {
      en: 'We architect practical brownfield Industrial IoT and plant digitalization roadmaps that unlock real-time visibility and predictive intelligence without disrupting mission-critical PLC/DCS control networks.',
      id: 'Kami merancang arsitektur IIoT dan transformasi digital pabrik brownfield yang menghadirkan visibilitas waktu nyata dan analitik prediktif tanpa mengganggu keandalan jaringan kontrol PLC/DCS.',
    },
    challenges: {
      en: [
        'Isolated plant equipment data trapped in local panels or paper inspection logs',
        'Cybersecurity and control-network stability risks during IT/OT convergence',
        'Alert fatigue from uncalibrated dashboard thresholds disconnected from maintenance workflows',
      ],
      id: [
        'Data peralatan terisolasi di panel lokal atau masih dicatat dalam formulir kertas',
        'Risiko keamanan siber dan stabilitas kontrol saat menghubungkan jaringan OT dan IT',
        'Kelelahan notifikasi akibat ambang batas dasbor yang tidak dikalibrasi dengan alur kerja pemeliharaan',
      ],
    },
    approach: {
      en: [
        'Separate telemetry read-only data paths from safety and control loops via industrial gateways',
        'Combine process context (flow, pressure, current) with asset health telemetry before raising alerts',
        'Deploy in focused phases targeting high-impact production bottlenecks first',
      ],
      id: [
        'Memisahkan jalur baca telemetri dari loop keselamatan dan kontrol melalui gateway industri',
        'Menggabungkan konteks proses (aliran, tekanan, arus) dengan telemetri kesehatan aset sebelum memicu peringatan',
        'Menerapkan proyek secara bertahap dengan prioritas pada lini produksi paling berdampak',
      ],
    },
    capabilities: {
      en: [
        'OPC UA, Modbus, HART & MQTT telemetry architecture',
        'Brownfield OT/IT network segmentation strategy',
        'Historian, OEE & condition dashboard framing',
      ],
      id: [
        'Arsitektur telemetri OPC UA, Modbus, HART & MQTT',
        'Strategi segmentasi jaringan OT/IT untuk fasilitas eksisting',
        'Perancangan historian, visibilitas OEE & dasbor kondisi aset',
      ],
    },
    relevantProducts: {
      en: [
        'Wireless & Wired IIoT Condition Sensors',
        'Industrial Edge Gateways & Protocol Converters',
        'Smart Transmitters & Digital Control Cabinets',
      ],
      id: [
        'Sensor Kondisi IIoT Nirkabel & Kabel',
        'Gateway Edge Industri & Konverter Protokol',
        'Transmitter Cerdas & Panel Kontrol Digital',
      ],
    },
    applicableTechnologies: {
      en: [
        'Industrial IoT & Edge Telemetry',
        'Predictive Maintenance & AI Analytics',
        'Unified Engineering Advisory & Automated Reporting',
      ],
      id: [
        'Industrial IoT & Telemetri Edge',
        'Analitik Pemeliharaan Prediktif & AI',
        'Asistensi Rekayasa Terpadu & Pelaporan Otomatis',
      ],
    },
    applications: {
      en: [
        'Multi-site utility & pumping station monitoring',
        'Rotating machinery fleet health surveillance',
        'Plant energy & compressed air performance tracking',
      ],
      id: [
        'Pemantauan stasiun pompa dan utilitas lintas area pabrik',
        'Pengawasan kesehatan armada mesin berputar secara terpusat',
        'Pelacakan efisiensi energi listrik, uap, dan udara tekan',
      ],
    },
    businessValue: {
      en: [
        'Earlier warning windows on degrading plant equipment prior to forced outage',
        'Unified engineering records connecting telemetry anomalies directly to RCA actions',
        'Scalable architecture avoiding vendor lock-in across future plant expansions',
      ],
      id: [
        'Jendela peringatan lebih dini terhadap penurunan kondisi mesin sebelum mati mendadak',
        'Rekam jejak teknis terpadu yang menghubungkan anomali data dengan tindakan RCA',
        'Arsitektur skalabel yang terhindar dari ketergantungan pada satu vendor saja',
      ],
    },
    targetService: 'iiot-digitalization',
    bannerSrc: SERVICE_BANNER_MEDIA['iiot-digitalization'].src,
  },
  {
    id: 'automation-control',
    indexLabel: '05',
    category: { en: 'Core Pillar 05', id: 'Pilar Solusi 05' },
    title: { en: 'Automation & Control', id: 'Otomasi & Sistem Kontrol' },
    summary: {
      en: 'Control valve sizing, actuator & positioner integration, VFD speed modulation, and PLC/DCS process stability.',
      id: 'Sizing control valve, integrasi aktuator & positioner, modulasi kecepatan VFD, serta stabilitas kontrol PLC/DCS.',
    },
    overview: {
      en: 'Stable automated control protects product quality, reduces energy waste, and prevents mechanical fatigue. VALNUSA bridges process dynamics, valve/actuator hardware, drive electronics, and control loop tuning.',
      id: 'Sistem kontrol otomatis yang stabil menjaga mutu produk, menekan pemborosan energi, dan mencegah kelelahan mekanikal peralatan. VALNUSA memadukan dinamika proses, aktuasi valve, penggerak VFD, dan kestabilan loop kontrol.',
    },
    challenges: {
      en: [
        'Control valve hunting, stiction, or cavitation damage caused by oversized Cv selection',
        'Manual bypass operation due to unstable PID loops or poorly calibrated field transmitters',
        'High valve wear and hydraulic hammer across pumping and steam distribution headers',
      ],
      id: [
        'Control valve mengalami hunting, stiction, atau kavitasi akibat pemilihan Cv yang kebesaran',
        'Operasi masih mengandalkan bypass manual karena loop PID tidak stabil atau transmitter menyimpang',
        'Keausan trim valve dan water hammer pada jaringan pompa dan distribusi uap',
      ],
    },
    approach: {
      en: [
        'Verify required Cv/Kv across minimum, normal, and maximum operating cases',
        'Match valve trim characteristic, actuator thrust/torque margin, and smart positioner diagnostics',
        'Coordinate VFD vs. valve modulation strategies to minimize combined pumping and throttling losses',
      ],
      id: [
        'Memverifikasi kebutuhan Cv/Kv pada kondisi aliran minimum, normal, dan maksimum',
        'Menyelaraskan karakteristik trim valve, margin torsi aktuator, serta diagnostik smart positioner',
        'Mengkoordinasikan kontrol VFD dan modulasi valve untuk menekan rugi energi throttling',
      ],
    },
    capabilities: {
      en: [
        'ISA-75.01 / IEC 60534 control valve Cv screening',
        'Actuator fail-safe & ESD shutdown review',
        'VFD pressure/flow cascade control design',
        'Smart positioner & loop health diagnostics',
      ],
      id: [
        'Skrining ukuran Cv control valve sesuai ISA-75.01 / IEC 60534',
        'Peninjauan aktuator fail-safe & katup shutdown darurat (ESD)',
        'Perancangan kontrol kaskade tekanan/aliran berbasis VFD',
        'Diagnostik kesehatan loop dan smart positioner',
      ],
    },
    relevantProducts: {
      en: [
        'Pneumatic, Electric & Hydraulic Control Valves',
        'Smart Valve Positioners & Limit Switches',
        'Isolation, Shutdown & Check Valves',
        'Variable Frequency Drives (VFDs) & PLC Panels',
      ],
      id: [
        'Control Valve Pneumatik, Elektrik & Hidraulik',
        'Smart Valve Positioner & Limit Switch',
        'Isolation, Shutdown & Check Valve',
        'Panel Kontrol PLC & Penggerak VFD',
      ],
    },
    applicableTechnologies: {
      en: [
        'Smart Automation & Closed-Loop Control',
        'Digital Valve Diagnostics (HART / Fieldbus)',
        'Safety Instrumented & Interlock Governance',
      ],
      id: [
        'Otomasi Cerdas & Kontrol Loop Tertutup',
        'Diagnostik Valve Digital (HART / Fieldbus)',
        'Tata Kelola Sistem Interlock & Keselamatan Proses',
      ],
    },
    applications: {
      en: [
        'Boiler feedwater & steam pressure letdown stations',
        'Chemical dosing & pH neutralization control loops',
        'Parallel pump pressure stabilization headers',
      ],
      id: [
        'Stasiun pengatur tekanan uap & air umpan boiler',
        'Loop kontrol dosing kimia & netralisasi pH limbah',
        'Header stabilisasi tekanan pompa paralel',
      ],
    },
    businessValue: {
      en: [
        'Tighter process quality tolerances with reduced rework and off-spec batches',
        'Lower trim erosion and valve maintenance frequency',
        'Substantial power savings when replacing heavy throttling with speed control',
      ],
      id: [
        'Toleransi mutu proses yang lebih presisi dan penurunan produk di luar spesifikasi',
        'Penurunan erosi trim valve serta frekuensi perbaikan aktuator',
        'Penghematan daya listrik signifikan saat mengganti throttling berat dengan kontrol VFD',
      ],
    },
    targetService: 'technical-assistant',
    bannerSrc: SERVICE_BANNER_MEDIA['business-advisory'].src,
  },
  {
    id: 'business-technical-advisory',
    indexLabel: '06',
    category: { en: 'Core Pillar 06', id: 'Pilar Solusi 06' },
    title: { en: 'Business & Technical Advisory', id: 'Konsultasi Bisnis & Teknis' },
    summary: {
      en: 'Executive feasibility studies, CAPEX/OPEX modeling, ROI/NPV/TCO validation, and risk-gated investment decisions.',
      id: 'Studi kelayakan eksekutif, pemodelan CAPEX/OPEX, validasi ROI/NPV/TCO, serta dukungan keputusan investasi.',
    },
    overview: {
      en: 'Technical upgrades only move forward when engineers and finance leaders speak the same language. VALNUSA translates asset performance, energy savings, and reliability gains into auditable financial models and board-ready PDF reports.',
      id: 'Peningkatan teknis pabrik hanya dapat dieksekusi jika tim teknik dan keuangan memiliki bahasa yang sama. VALNUSA menerjemahkan kinerja aset, efisiensi energi, dan keandalan menjadi model finansial yang auditable serta laporan PDF siap tinjau manajemen.',
    },
    challenges: {
      en: [
        'Engineering CAPEX proposals delayed or rejected due to unclear financial assumptions',
        'Conflating direct cash OPEX savings with theoretical avoided-downtime revenue',
        'Lack of sensitivity modeling for operating hours, energy tariffs, and utilization swings',
      ],
      id: [
        'Proposal CAPEX teknik tertunda atau ditolak karena asumsi finansial tidak transparan',
        'Pencampuran penghematan kas langsung dengan asumsi nilai produksi yang terselamatkan',
        'Ketiadaan analisis sensitivitas terhadap perubahan jam operasi, tarif listrik, dan utilisasi',
      ],
    },
    approach: {
      en: [
        'Separate Direct Cash Savings, Annual OPEX, and Avoided Production Loss explicitly',
        'Apply explicit plain-text ROI, Payback, NPV, IRR, and multi-year TCO formulas',
        'Require defined verification gates between Preliminary Study, Pilot, and Capital Approval',
      ],
      id: [
        'Memisahkan secara tegas penghematan kas langsung, OPEX tahunan, dan potensi kerugian terhindarkan',
        'Menggunakan formula terbuka untuk ROI, Payback, NPV, IRR, serta TCO jangka panjang',
        'Menetapkan gerbang verifikasi yang jelas dari Kajian Awal, Pilot, hingga Persetujuan Modal',
      ],
    },
    capabilities: {
      en: [
        'Multi-scenario CAPEX/OPEX/TCO financial modeling',
        'Technical & commercial feasibility governance',
        'International-standard PDF Advisory Report authoring',
      ],
      id: [
        'Pemodelan finansial CAPEX/OPEX/TCO multi-skenario',
        'Tata kelola studi kelayakan teknis & komersial',
        'Penyusunan laporan PDF konsultasi berstandar internasional',
      ],
    },
    relevantProducts: {
      en: [
        'Full Capital Equipment & Skid Modernization Scopes',
        'Energy-Efficiency VFD & Pumping System Packages',
        'Plant-Wide Condition Monitoring & IIoT Fleets',
      ],
      id: [
        'Lingkup Modernisasi Peralatan & Paket Skid Kapital',
        'Paket Efisiensi Energi VFD & Sistem Pemompaan',
        'Armada Sistem Pemantauan Kondisi & IIoT Pabrik',
      ],
    },
    applicableTechnologies: {
      en: [
        'VALNUSA Deterministic Engineering & ROI Calculators',
        'PALAPA Strategic & Financial Advisory Engine (Mr. Palapa)',
        'Formal Document Control & PDF Report Studio',
      ],
      id: [
        'Kalkulator Deterministik Teknik & ROI VALNUSA',
        'Mesin Konsultasi Strategis & Finansial PALAPA (Mr. Palapa)',
        'Studio Dokumen & Laporan PDF Terkendali',
      ],
    },
    applications: {
      en: [
        'Annual capital budgeting & maintenance capex justification',
        'Make vs. upgrade vs. replace equipment lifecycle decisions',
        'Technology pilot business cases for industrial operations',
      ],
      id: [
        'Penyusunan anggaran modal tahunan & justifikasi CAPEX pemeliharaan',
        'Keputusan investasi upgrade vs. penggantian aset secara menyeluruh',
        'Penyusunan business case pilot teknologi bagi operasional pabrik',
      ],
    },
    businessValue: {
      en: [
        'Faster investment review cycles through auditable assumptions and sensitivity ranges',
        'Zero double-counting risk across engineering and finance teams',
        'Standardized executive documentation generated directly in VALNUSA Workspace',
      ],
      id: [
        'Siklus peninjauan investasi lebih cepat berkat asumsi terbuka dan rentang sensitivitas',
        'Bebas risiko penghitungan ganda antara departemen teknik dan keuangan',
        'Dokumentasi eksekutif terstandar yang dihasilkan langsung di VALNUSA Workspace',
      ],
    },
    targetService: 'business-advisory',
    bannerSrc: SERVICE_BANNER_MEDIA['business-advisory'].src,
  },
];

/* ============================================================================
 * 3. INDUSTRIES — 8 DEDICATED INDUSTRIAL SECTORS WITH FULL DETAIL PAGES
 * ========================================================================== */
export interface IndustryDetailItem {
  slug: IndustrySlug;
  name: BilingualText;
  verticalMatch: string;
  tagline: BilingualText;
  overview: BilingualText;
  challenges: { en: string[]; id: string[] };
  relevantProducts: { en: string[]; id: string[] };
  applicableTechnologies: { en: string[]; id: string[] };
  recommendedSolutions: SolutionId[];
  applications: { en: string[]; id: string[] };
}

export const INDUSTRY_DETAILS: IndustryDetailItem[] = [
  {
    slug: 'mining-mineral',
    name: { en: 'Mining & Mineral Processing', id: 'Pertambangan & Pengolahan Mineral' },
    verticalMatch: 'Mining & Mineral Processing',
    tagline: {
      en: 'High-wear slurry handling, crushing/milling drives, dewatering, and remote reliability.',
      id: 'Penanganan slurry abrasif, penggerak crusher/mill, dewatering, dan keandalan aset jarak jauh.',
    },
    overview: {
      en: 'Mining, mineral concentrators, and smelting operations run heavy-duty rotating equipment under extreme abrasion, shock loads, dust, and remote site logistics where unscheduled outages rapidly impact production tonnage.',
      id: 'Operasi pertambangan, pengolahan mineral, dan smelter mengandalkan mesin berat di bawah kondisi abrasi tinggi, beban kejut, debu, dan lokasi terpencil di mana gangguan mendadak langsung menekan tonase produksi.',
    },
    challenges: {
      en: [
        'Severe slurry pump impeller, liner, and shaft seal wear causing frequent maintenance interventions',
        'Gearbox, crusher, and grinding mill bearing distress with limited warning lead time',
        'Mine dewatering pumping stations operating across fluctuating static heads and remote power supplies',
      ],
      id: [
        'Keausan berat pada impeller, liner, dan seal pompa slurry yang memicu penghentian sering',
        'Gangguan bearing pada gearbox, crusher, dan grinding mill dengan waktu peringatan dini terbatas',
        'Stasiun pompa dewatering tambang bekerja pada head dinamis dan pasokan daya area terpencil',
      ],
    },
    relevantProducts: {
      en: [
        'Heavy-Duty Slurry & Multistage Dewatering Pumps',
        'High-Pressure Knife Gate & Slurry Pinch/Check Valves',
        'Industrial Air Compressors & Dust Filtration Packages',
        'Ruggedized Triaxial Vibration & Bearing Temperature Sensors',
      ],
      id: [
        'Pompa Slurry Berat & Pompa Dewatering Multistage',
        'Knife Gate Valve & Check Valve Layanan Slurry',
        'Kompresor Udara Industri & Unit Filtrasi Debu',
        'Sensor Vibrasi Triaksial & Temperatur Bearing Tahan Debu',
      ],
    },
    applicableTechnologies: {
      en: [
        'Condition Monitoring for Slow & Variable Speed Drives',
        'Wireless & Edge IIoT Remote Asset Telemetry',
        'Predictive Bearing Fault & Wear Trend Analytics',
      ],
      id: [
        'Pemantauan Kondisi untuk Penggerak Kecepatan Rendah & Variabel',
        'Telemetri Aset Jarak Jauh Berbasis Edge & IIoT Nirkabel',
        'Analitik Prediktif Keausan & Kerusakan Bearing',
      ],
    },
    recommendedSolutions: ['maintenance-reliability', 'digitalization-iiot', 'engineering-solutions'],
    applications: {
      en: [
        'Concentrator slurry cyclone feed and tailings transfer headers',
        'Pit dewatering multistage booster skids',
        'Crusher, conveyor drive, and ball/SAG mill lubrication & health monitoring',
      ],
      id: [
        'Pompa umpan siklon slurry dan jalur transfer tailing konsentrator',
        'Skid booster dewatering tambang bertingkat',
        'Pemantauan kesehatan penggerak crusher, konveyor, dan ball/SAG mill',
      ],
    },
  },
  {
    slug: 'oil-gas-petrochemical',
    name: { en: 'Oil, Gas & Petrochemical', id: 'Minyak, Gas & Petrokimia' },
    verticalMatch: 'Oil & Gas',
    tagline: {
      en: 'Hydrocarbon integrity, process safety protection, seal reliability, and thermal transfer.',
      id: 'Integritas proses hidrokarbon, proteksi keselamatan tekanan, keandalan seal, dan perpindahan panas.',
    },
    overview: {
      en: 'Upstream, midstream, refining, and petrochemical facilities demand uncompromising compliance with API, ASME, ISA, and hazardous-area standards across volatile fluids, elevated pressures, and tight thermal windows.',
      id: 'Fasilitas hulu, hilir, kilang, dan petrokimia menuntut kepatuhan ketat terhadap standar API, ASME, ISA, serta klasifikasi area berbahaya untuk fluida mudah menguap, tekanan tinggi, dan kontrol termal presisi.',
    },
    challenges: {
      en: [
        'Mechanical seal flashing and suction cavitation on hot hydrocarbon or light-end transfer pumps',
        'Overpressure relief margin verification, PSV chatter, and flare header backpressure limits',
        'Control valve flashing, cavitation noise, and loop instability across wide turndown ratios',
      ],
      id: [
        'Flashing mechanical seal dan kavitasi hisap pada pompa transfer hidrokarbon bersuhu tinggi',
        'Verifikasi kapasitas PSV, potensi chatter, dan batas tekanan balik pada jaringan flare',
        'Kavitasi, kebisingan, dan ketidakstabilan control valve pada rentang beban operasi yang lebar',
      ],
    },
    relevantProducts: {
      en: [
        'API-Style Process Centrifugal & Positive Displacement Pumps',
        'Process Gas Compressors & Shell-and-Tube Heat Exchangers',
        'Pressure Safety Valves (PSV) & Emergency Shutdown Valves',
        'Hazardous-Area Process Transmitters & Smart Positioners',
      ],
      id: [
        'Pompa Proses Sentrifugal & Positive Displacement',
        'Kompresor Gas Proses & Heat Exchanger Shell-and-Tube',
        'Pressure Safety Valve (PSV) & Katup Shutdown Darurat',
        'Transmitter Proses Area Berbahaya & Smart Positioner',
      ],
    },
    applicableTechnologies: {
      en: [
        'Online Vibration & Seal Health Condition Surveillance',
        'HART / Digital Valve Diagnostics & Loop Performance',
        'API 520 Relief & Hydraulic Engineering Simulation',
      ],
      id: [
        'Pengawasan Vibrasi Online & Kesehatan Mechanical Seal',
        'Diagnostik Valve Digital HART & Stabilitas Loop Kontrol',
        'Simulasi Hidraulik & Skrining Relief Mengacu API 520',
      ],
    },
    recommendedSolutions: ['engineering-solutions', 'automation-control', 'industrial-technology'],
    applications: {
      en: [
        'Hot process transfer & reflux pumping systems',
        'Gas compression, cooling, and knockout separation packages',
        'Reactor thermal conditioning and relief system screening',
      ],
      id: [
        'Sistem pompa transfer proses bersuhu tinggi & refluks',
        'Paket kompresi gas, pendinginan, dan pemisahan kondensat',
        'Pengondisian termal reaktor serta skrining sistem proteksi tekanan',
      ],
    },
  },
  {
    slug: 'power-generation-energy',
    name: { en: 'Power Generation & Energy', id: 'Pembangkit Listrik & Energi' },
    verticalMatch: 'Power Generation & Energy',
    tagline: {
      en: 'Boiler feedwater reliability, cooling circuits, turbine auxiliaries, and dispatch efficiency.',
      id: 'Keandalan pompa umpan boiler, sirkuit pendingin, peralatan bantu turbin, dan efisiensi energi.',
    },
    overview: {
      en: 'Base-load and captive industrial power plants depend on continuous availability of boiler feedwater, condensate extraction, circulating cooling water, and auxiliary compressed air systems to sustain heat rate and grid stability.',
      id: 'Pembangkit listrik utama maupun captive power industri bergantung pada keandalan kontinu sistem air umpan boiler, ekstraksi kondensat, air pendingin sirkulasi, serta udara instrumen demi menjaga efisiensi termal.',
    },
    challenges: {
      en: [
        'High-pressure multistage boiler feed pump axial thrust, balancing drum wear, and warm-up distortion',
        'Circulating water pump and cooling tower fan efficiency losses across seasonal ambient swings',
        'Steam letdown control valve erosion and desuperheater thermal shock',
      ],
      id: [
        'Keausan balancing drum, gaya aksial berlebih, dan distorsi termal pada pompa umpan boiler bertekanan tinggi',
        'Penurunan efisiensi pompa air sirkulasi dan fan menara pendingin akibat variasi beban musiman',
        'Erosi trim control valve uap dan kejut termal pada sistem desuperheater',
      ],
    },
    relevantProducts: {
      en: [
        'High-Pressure Multistage Boiler Feed & Condensate Pumps',
        'Large-Flow Circulating Cooling Pumps & Plate Coolers',
        'High-Pressure Globe Control Valves & Steam PSVs',
        'Instrument Air Compressor & Dryer Skid Packages',
      ],
      id: [
        'Pompa Multistage Tekanan Tinggi Umpan Boiler & Kondensat',
        'Pompa Sirkulasi Kapasitas Besar & Penukar Panas Pelat',
        'Control Valve Globe Tekanan Tinggi & PSV Uap',
        'Paket Kompresor & Pengering Udara Instrumen',
      ],
    },
    applicableTechnologies: {
      en: [
        'Continuous Shaft Vibration & Bearing Temperature Monitoring',
        'VFD Pump/Fan Energy Optimization & Affinity Control',
        'Predictive Maintenance & Condenser/Exchanger Fouling Tracking',
      ],
      id: [
        'Pemantauan Kontinu Vibrasi Poros & Temperatur Bearing',
        'Optimasi Energi Pompa/Fan dengan VFD',
        'Analitik Pemeliharaan Prediktif & Pelacakan Fouling Kondensor',
      ],
    },
    recommendedSolutions: ['engineering-solutions', 'maintenance-reliability', 'business-technical-advisory'],
    applications: {
      en: [
        'Boiler feedwater & auxiliary steam conditioning trains',
        'Closed-loop turbine lube oil and stator cooling skids',
        'Demineralized water & condensate polishing booster systems',
      ],
      id: [
        'Rangkaian air umpan boiler & pengondisian uap bantu',
        'Skid pendingin minyak pelumas turbin dan sistem air demineralisasi',
        'Sistem booster pendingin utama dan pengolahan kondensat',
      ],
    },
  },
  {
    slug: 'cement-building-materials',
    name: { en: 'Cement & Building Materials', id: 'Semen & Bahan Bangunan' },
    verticalMatch: 'Cement',
    tagline: {
      en: 'High-dust rotating reliability, kiln/mill fan systems, compressed air, and thermal cooling.',
      id: 'Keandalan mesin berputar di lingkungan berdebu, sistem fan kiln/mill, udara tekan, dan pendinginan.',
    },
    overview: {
      en: 'Cement plants operate 24/7 kiln lines, vertical roller mills, high-power ID/FD fans, and dense pneumatic conveying networks where unplanned kiln stops carry steep thermal restart penalties and refractory stress.',
      id: 'Pabrik semen mengoperasikan lini kiln 24/7, vertical roller mill, fan ID/FD berdaya besar, dan jaringan transportasi pneumatik di mana penghentian mendadak menimbulkan kerugian energi pemanasan ulang dan stres refraktori.',
    },
    challenges: {
      en: [
        'ID/FD fan impeller dust buildup, aerodynamic imbalance, and bearing housing vibration',
        'Vertical roller mill and kiln main gearbox tooth wear and lubricant contamination',
        'Compressed air leaks and pressure drops across pulse-jet baghouse filter cleaning systems',
      ],
      id: [
        'Penumpukan debu pada impeller fan ID/FD memicu ketidakseimbangan dan vibrasi tinggi',
        'Keausan gigi gearbox utama kiln/VRM dan kontaminasi oli pelumas oleh debu halus',
        'Kebocoran dan penurunan tekanan udara tekan pada sistem pembersihan baghouse filter',
      ],
    },
    relevantProducts: {
      en: [
        'Industrial Screw Compressors & Air Receiver Packages',
        'Thermal Conditioning & Lube-Oil Cooling Heat Exchangers',
        'Dust-Sealed Butterfly, Knife Gate & Check Valves',
        'High-Temperature Vibration & Lube Oil Condition Sensors',
      ],
      id: [
        'Kompresor Screw Industri & Paket Tangki Udara Tekan',
        'Heat Exchanger Pendingin Oli Pelumas & Pengondisian Termal',
        'Butterfly Valve, Knife Gate & Check Valve Tahan Debu',
        'Sensor Vibrasi Suhu Tinggi & Kondisi Oli Pelumas',
      ],
    },
    applicableTechnologies: {
      en: [
        '24/7 Online Condition Monitoring on Kiln & Mill Drives',
        'Ultrasonic Compressed Air & Seal Leak Inspection',
        'FMEA / RCM Criticality Governance for Turnarounds',
      ],
      id: [
        'Pemantauan Kondisi Online 24/7 pada Penggerak Kiln & Mill',
        'Inspeksi Ultrasonik Kebocoran Udara Tekan & Bearing',
        'Tata Kelola Kekritisan FMEA / RCM untuk Turnaround Pabrik',
      ],
    },
    recommendedSolutions: ['maintenance-reliability', 'industrial-technology', 'digitalization-iiot'],
    applications: {
      en: [
        'Preheater ID fan, cooler fan, and baghouse air-header systems',
        'Kiln girth gear, mill reducer, and hydraulic roller lubrication skids',
        'Clinker cooling water and utility recirculation loops',
      ],
      id: [
        'Sistem fan ID preheater, fan pendingin klinker, dan header udara baghouse',
        'Skid pelumasan gearbox utama mill, kiln, dan sistem hidraulik',
        'Sirkulasi air pendingin peralatan dan utilitas pabrik semen',
      ],
    },
  },
  {
    slug: 'water-wastewater',
    name: { en: 'Water & Wastewater', id: 'Pengolahan Air & Air Limbah' },
    verticalMatch: 'Water & Wastewater Treatment',
    tagline: {
      en: 'Hydraulic pumping efficiency, chemical dosing precision, membrane skids, and plant automation.',
      id: 'Efisiensi hidraulik pemompaan, presisi dosing kimia, skid filtrasi, dan otomasi instalasi.',
    },
    overview: {
      en: 'Municipal and industrial water & wastewater treatment plants rely on continuous pumping, aeration, chemical dosing, pH control, and filtration systems where electricity and chemical reagents dominate lifecycle OPEX.',
      id: 'Instalasi pengolahan air bersih dan air limbah industri bergantung pada pemompaan kontinu, aerasi, dosing kimia, kontrol pH, dan filtrasi di mana konsumsi listrik dan bahan kimia mendominasi biaya operasional.',
    },
    challenges: {
      en: [
        'Excessive pumping power bills from fixed-speed intake/booster pumps operating at partial demand',
        'Inaccurate chemical dosing leading to reagent waste or effluent compliance excursions',
        'Submersible pump clogging, aeration blower surging, and membrane fouling pressure drop',
      ],
      id: [
        'Tagihan listrik pompa intake/booster yang tinggi akibat operasi kecepatan tetap saat beban parsial',
        'Ketidaktepatan dosing koagulan/kimia yang memboroskan bahan kimia atau mengganggu baku mutu efluen',
        'Penyumbatan pompa submersible, surging blower aerasi, dan fouling pada unit filtrasi membran',
      ],
    },
    relevantProducts: {
      en: [
        'Submersible, Vertical Turbine & Multistage Booster Pumps',
        'Precision Chemical Dosing Pumps & Injection Skids',
        'Butterfly, Check & Modulating Flow Control Valves',
        'pH, Turbidity, Dissolved Oxygen & Flow Instrumentation',
      ],
      id: [
        'Pompa Submersible, Vertical Turbine & Booster Multistage',
        'Pompa Dosing Kimia Presisi & Skid Injeksi Koagulan',
        'Butterfly Valve, Check Valve & Control Valve Aliran',
        'Instrumentasi pH, Kekeruhan, DO & Flowmeter Proses',
      ],
    },
    applicableTechnologies: {
      en: [
        'VFD Pressure & Flow Cascade Control',
        'Automated Chemical Dosing Loop Feedback',
        'Remote Pump Station IIoT Telemetry & Level Monitoring',
      ],
      id: [
        'Kontrol Kaskade Tekanan & Aliran Berbasis VFD',
        'Umpan Balik Otomatis Loop Dosing Kimia',
        'Telemetri IIoT Stasiun Pompa & Pemantauan Level Jarak Jauh',
      ],
    },
    recommendedSolutions: ['engineering-solutions', 'automation-control', 'digitalization-iiot'],
    applications: {
      en: [
        'Raw water intake, clarification, and RO feed booster skids',
        'Coagulant, polymer, NaOH, and chlorine chemical dosing packages',
        'Effluent aeration, sludge transfer, and reuse polishing lines',
      ],
      id: [
        'Intake air baku, klarifikasi, dan skid booster umpan RO',
        'Paket dosing koagulan, polimer, penetralan pH, dan desinfeksi',
        'Aerasi biologis, transfer lumpur IPAL, dan daur ulang air proses',
      ],
    },
  },
  {
    slug: 'palm-oil-oleochemical',
    name: { en: 'Palm Oil & Oleochemical', id: 'Kelapa Sawit & Oleokimia' },
    verticalMatch: 'Palm Oil Processing',
    tagline: {
      en: 'High-viscosity fluid transfer, thermal processing, boiler reliability, and effluent handling.',
      id: 'Transfer fluida viskositas tinggi, proses termal, keandalan boiler, dan pengolahan limbah.',
    },
    overview: {
      en: 'Palm oil mills, refineries, and oleochemical complexes process viscous, temperature-sensitive oils, fatty acids, high-pressure steam, and aggressive effluent streams requiring heat-traced transfer and reliable utility balance.',
      id: 'Pabrik kelapa sawit, rafinasi, dan kompleks oleokimia mengolah minyak nabati berviskositas tinggi, asam lemak, uap bertekanan, dan limbah cair organik yang menuntut keandalan transfer termal dan keseimbangan utilitas.',
    },
    challenges: {
      en: [
        'Positive displacement and centrifugal pump cavitation or seal wear on viscous CPO, stearin, and fatty acids',
        'Plate and shell-and-tube heat exchanger fouling reducing refinery deodorization & fractionation efficiency',
        'Steam sterilizer pressure fluctuation affecting kernel quality and turbine backpressure balance',
      ],
      id: [
        'Kavitasi dan keausan seal pompa pada pemindahan CPO, stearin, dan asam lemak berviskositas tinggi',
        'Fouling pada plate dan shell-and-tube heat exchanger yang menurunkan efisiensi rafinasi',
        'Fluktuasi tekanan uap sterilizer yang memengaruhi mutu proses dan keseimbangan turbin',
      ],
    },
    relevantProducts: {
      en: [
        'Positive Displacement & Jacketed Process Transfer Pumps',
        'Plate & Shell-and-Tube Thermal Exchangers',
        'Steam Control Valves, Traps & Pressure Safety Valves',
        'Viscosity-Aware Temperature, Pressure & Level Transmitters',
      ],
      id: [
        'Pompa Positive Displacement & Pompa Transfer Berjaket Pemanas',
        'Heat Exchanger Pelat & Shell-and-Tube Layanan Minyak Nabati',
        'Control Valve Uap, Steam Trap & Pressure Safety Valve',
        'Transmitter Temperatur, Tekanan & Level Proses Tahan Korosi',
      ],
    },
    applicableTechnologies: {
      en: [
        'Thermal Duty & Exchanger Fouling Analytics',
        'Steam Header Automation & Backpressure Stabilization',
        'Rotating Asset Condition Monitoring across Mill & Boiler Houses',
      ],
      id: [
        'Analitik Beban Termal & Pelacakan Fouling Heat Exchanger',
        'Otomasi Header Uap & Stabilisasi Tekanan Balik',
        'Pemantauan Kondisi Mesin Pabrik & Stasiun Boiler',
      ],
    },
    recommendedSolutions: ['engineering-solutions', 'maintenance-reliability', 'automation-control'],
    applications: {
      en: [
        'CPO, RBDPO, fatty acid, and glycerine heated transfer skids',
        'Sterilizer, boiler feedwater, and deaerator steam control loops',
        'POME biogas / effluent cooling and treatment stations',
      ],
      id: [
        'Skid transfer CPO, RBDPO, asam lemak, dan gliserin berpemanas',
        'Loop kontrol sterilizer, air umpan boiler, dan deaerator',
        'Pendinginan dan pengolahan limbah cair POME serta sistem biogas',
      ],
    },
  },
  {
    slug: 'fertilizer-chemical',
    name: { en: 'Fertilizer & Chemical', id: 'Pupuk & Industri Kimia' },
    verticalMatch: 'Fertilizer',
    tagline: {
      en: 'High-pressure synthesis loops, corrosive dosing, process safety interlocks, and energy recovery.',
      id: 'Loop sintesis tekanan tinggi, dosing korosif, proteksi keselamatan proses, dan pemulihan energi.',
    },
    overview: {
      en: 'Ammonia, urea, NPK, and specialty chemical plants run continuous high-pressure, high-temperature reaction loops where corrosion control, accurate dosing, compressor uptime, and safety relief integrity are paramount.',
      id: 'Pabrik amonia, urea, NPK, dan bahan kimia mengoperasikan reaksi kontinu bertekanan dan bersuhu tinggi di mana ketahanan korosi, presisi dosing, keandalan kompresor, dan sistem pengaman tekanan sangat menentukan.',
    },
    challenges: {
      en: [
        'Corrosion, crystallization, and flashing risks across acid, caustic, and carbamate service lines',
        'Synthesis gas / air compressor efficiency degradation and intercooler fouling',
        'Ensuring rigorous SIL/PSV safety protection during emergency process upsets',
      ],
      id: [
        'Risiko korosi, kristalisasi, dan flashing pada jalur asam, kaustik, dan larutan proses reaktif',
        'Penurunan efisiensi kompresor gas sintesis/udara serta fouling pada intercooler',
        'Memastikan kesiapan proteksi keselamatan SIL/PSV saat terjadi gangguan proses darurat',
      ],
    },
    relevantProducts: {
      en: [
        'Alloy & Lined Chemical Dosing & Process Pumps',
        'Multi-Stage Centrifugal / Reciprocating Compressors',
        'PTFE-Lined / Alloy Control & Isolation Shutdown Valves',
        'Certified Pressure Safety Valves (PSV) & Rupture Discs',
      ],
      id: [
        'Pompa Dosing Kimia & Proses Material Paduan Tahan Korosi',
        'Kompresor Sentrifugal & Resiprokal Multi-Tingkat',
        'Control Valve & Shutdown Valve Berpelapis PTFE / Paduan Khusus',
        'Pressure Safety Valve (PSV) & Rupture Disc Proteksi Bejana',
      ],
    },
    applicableTechnologies: {
      en: [
        'Online Compressor & High-Criticality Machinery Diagnostics',
        'Smart Corrosion, Pressure & Analytical Process Telemetry',
        'Plant Energy & TCO Optimization Modeling',
      ],
      id: [
        'Diagnostik Online Kompresor & Mesin Kritis Pabrik',
        'Telemetri Cerdas Tekanan, Analitik Kimia & Korosi',
        'Pemodelan Efisiensi Energi Pabrik & Evaluasi TCO',
      ],
    },
    recommendedSolutions: ['industrial-technology', 'automation-control', 'business-technical-advisory'],
    applications: {
      en: [
        'High-pressure chemical injection & neutralization skids',
        'Ammonia/urea heat recovery and process gas cooling loops',
        'Reactor & storage vessel overpressure relief and ESD protection',
      ],
      id: [
        'Skid injeksi bahan kimia tekanan tinggi & unit netralisasi',
        'Pemulihan panas dan pendinginan gas proses amonia/urea',
        'Proteksi tekanan berlebih & katup shutdown pada reaktor dan tangki',
      ],
    },
  },
  {
    slug: 'general-manufacturing',
    name: { en: 'General Manufacturing', id: 'Manufaktur Umum' },
    verticalMatch: 'General Manufacturing',
    tagline: {
      en: 'Production line uptime, compressed air & chilled water efficiency, and smart factory readiness.',
      id: 'Ketersediaan lini produksi, efisiensi udara tekan & air dingin, serta kesiapan smart factory.',
    },
    overview: {
      en: 'Discrete, automotive, food & beverage, textile, and packaging manufacturers depend on reliable plant utilities—compressed air, chilled water, steam, and automated production machinery—to protect OEE and unit manufacturing cost.',
      id: 'Industri otomotif, makanan & minuman, tekstil, dan kemasan mengandalkan utilitas pabrik yang andal—udara tekan, chilled water, uap, dan mesin lini produksi—untuk menjaga OEE dan biaya per unit produk.',
    },
    challenges: {
      en: [
        'Compressed air networks consuming excessive power due to pressure band drift and air leaks',
        'Chilled water and HVAC pumping headers running inefficiently across shifting production shifts',
        'Unplanned motor, gearbox, or packaging line downtime eroding on-time delivery KPIs',
      ],
      id: [
        'Jaringan udara tekan menyerap listrik berlebih akibat fluktuasi tekanan dan kebocoran pipa',
        'Sistem pompa chilled water dan utilitas tidak efisien mengikuti perubahan jadwal shift',
        'Gangguan mendadak pada motor, gearbox, atau lini pengemasan yang menekan pencapaian OEE',
      ],
    },
    relevantProducts: {
      en: [
        'Industrial Screw & Oil-Free Air Compressors',
        'Chilled Water Pumps & Compact Plate Heat Exchangers',
        'Pneumatic / Electric Control Valves & Utility Gauges',
        'Modular Utility Metering & Pump Booster Skids',
      ],
      id: [
        'Kompresor Udara Screw Industri & Paket Bebas Oli',
        'Pompa Chilled Water & Heat Exchanger Pelat Kompak',
        'Control Valve Pneumatik/Elektrik & Instrumen Utilitas',
        'Skid Booster & Metering Utilitas Modular',
      ],
    },
    applicableTechnologies: {
      en: [
        'Smart Utility Sub-Metering & Energy Analytics',
        'PLC / SCADA Production Line Data Integration',
        'Compact IIoT Vibration & Motor Health Monitoring',
      ],
      id: [
        'Sub-Metering Utilitas Cerdas & Analitik Energi',
        'Integrasi Data Lini Produksi PLC / SCADA',
        'Pemantauan Kondisi IIoT Kompak untuk Motor & Mesin Produksi',
      ],
    },
    recommendedSolutions: ['digitalization-iiot', 'automation-control', 'business-technical-advisory'],
    applications: {
      en: [
        'Centralized compressed air header auditing & dryer skids',
        'Process chilled water & thermal conditioning stations',
        'Smart OEE & utility energy cost allocation dashboards',
      ],
      id: [
        'Audit header udara tekan terpusat & paket pengering udara',
        'Stasiun chilled water proses & pengondisian suhu lini produksi',
        'Dasbor OEE dan alokasi biaya energi utilitas per lini',
      ],
    },
  },
];

/* ============================================================================
 * 4. TECHNOLOGIES — 4 CATEGORIES + DEDICATED 8-SECTION TECHNOLOGY DETAIL PAGES
 * ========================================================================== */
export interface TechnologyCategoryMeta {
  id: TechnologyCategoryId;
  name: BilingualText;
  subtitle: BilingualText;
  bannerSrc: string;
}

export interface TechnologyDetailItem {
  id: string;
  categoryId: TechnologyCategoryId;
  title: BilingualText;
  tagline: BilingualText;
  overview: BilingualText;
  howItWorks: { en: string[]; id: string[] };
  keyCapabilities: { en: string[]; id: string[] };
  industrialApplications: { en: string[]; id: string[] };
  integrationPossibilities: { en: string[]; id: string[] };
  expectedBenefits: { en: string[]; id: string[] };
  relatedProductIds: string[];
  relatedSolutionIds: SolutionId[];
  serviceLink: ServiceModuleId;
}

export const TECHNOLOGY_CATEGORIES: TechnologyCategoryMeta[] = [
  {
    id: 'condition-monitoring',
    name: { en: 'Condition Monitoring', id: 'Pemantauan Kondisi (Condition Monitoring)' },
    subtitle: {
      en: 'Physical vibration, temperature, acoustic/ultrasound, thermography, and tribology diagnostics.',
      id: 'Diagnostik fisik vibrasi, temperatur, akustik/ultrasonik, termografi, dan analisis pelumas.',
    },
    bannerSrc: SERVICE_BANNER_MEDIA['maintenance-reliability'].src,
  },
  {
    id: 'predictive-ai-analytics',
    name: { en: 'Predictive Maintenance & AI Analytics', id: 'Pemeliharaan Prediktif & Analitik AI' },
    subtitle: {
      en: 'Multi-parameter anomaly detection, failure progression modeling, and PALAPA engineering synthesis.',
      id: 'Deteksi anomali multi-parameter, pemodelan progresi kegagalan, serta sintesis analitik bersama PALAPA.',
    },
    bannerSrc: PALAPA_MEDIA.src,
  },
  {
    id: 'industrial-iot-digitalization',
    name: { en: 'Industrial IoT & Digitalization', id: 'Industrial IoT & Digitalisasi' },
    subtitle: {
      en: 'Brownfield wireless/wired telemetry, OT/IT gateways, time-series historians, and plant dashboards.',
      id: 'Telemetri nirkabel/kabel brownfield, gateway OT/IT, time-series historian, dan dasbor pabrik.',
    },
    bannerSrc: SERVICE_BANNER_MEDIA['iiot-digitalization'].src,
  },
  {
    id: 'smart-automation-control',
    name: { en: 'Smart Automation & Control', id: 'Otomasi Cerdas & Sistem Kontrol' },
    subtitle: {
      en: 'VFD speed optimization, smart positioner diagnostics, cascade loops, and safety interlock architecture.',
      id: 'Optimasi kecepatan VFD, diagnostik smart positioner, kontrol kaskade, dan sistem interlock keselamatan.',
    },
    bannerSrc: SERVICE_BANNER_MEDIA['engineering-solutions'].src,
  },
];

export const TECHNOLOGIES_CATALOG: TechnologyDetailItem[] = [
  {
    id: 'tech-vibration-diagnostics',
    categoryId: 'condition-monitoring',
    title: {
      en: 'Rotating Asset Vibration & Multi-Parameter Monitoring',
      id: 'Pemantauan Vibrasi & Multi-Parameter Aset Berputar',
    },
    tagline: {
      en: 'Separating direct housing measurements from FFT spectrum interpretation and operating context.',
      id: 'Memisahkan pengukuran fisik langsung dari interpretasi spektrum FFT dan konteks beban operasi.',
    },
    overview: {
      en: 'Multi-axis piezoelectric and MEMS vibration monitoring paired with bearing temperature and process pressure context provides non-intrusive early visibility into imbalance, misalignment, looseness, bearing wear, and hydraulic cavitation.',
      id: 'Pemantauan vibrasi multi-sumbu yang dipadukan dengan temperatur bearing dan konteks tekanan proses memberikan visibilitas dini terhadap unbalance, misalignment, looseness, keausan bearing, dan kavitasi hidraulik tanpa membongkar mesin.',
    },
    howItWorks: {
      en: [
        'Level 1 (Direct Measurement): Accelerometers capture surface acceleration, velocity RMS, and housing temperature at defined bearing planes.',
        'Level 2 (Signal Processing): High-frequency envelope and FFT frequency spectra separate 1x/2x shaft harmonics from bearing fault frequencies.',
        'Level 3 (Condition Inference): Correlates spectrum peaks against shaft RPM, suction pressure, and process flow rate to narrow candidate fault modes.',
        'Level 4 (Confirmed Diagnosis): Guided physical inspection, alignment check, or teardown verifies the true root cause before major capital repair.',
      ],
      id: [
        'Level 1 (Pengukuran Langsung): Akselerometer merekam percepatan, kecepatan RMS, dan temperatur pada posisi bearing yang ditentukan.',
        'Level 2 (Pemrosesan Sinyal): Analisis envelope frekuensi tinggi dan spektrum FFT memisahkan harmonik 1x/2x dari frekuensi cacat bearing.',
        'Level 3 (Inferensi Kondisi): Mengkorelasikan puncak spektrum dengan RPM, tekanan hisap, dan laju alir proses untuk mempersempit kandidat gangguan.',
        'Level 4 (Diagnosis Terkonfirmasi): Inspeksi fisik terarah atau pembongkaran memastikan akar masalah aktual sebelum perbaikan besar.',
      ],
    },
    keyCapabilities: {
      en: [
        'ISO 10816 / ISO 20816 velocity & acceleration trend screening (site RPM baseline required)',
        'Distinguishing hydraulic cavitation broadband energy from mechanical unbalance',
        'Configurable warning vs. critical alarm bands aligned with asset criticality',
      ],
      id: [
        'Skrining tren kecepatan & percepatan mengacu kerangka ISO 10816 / ISO 20816',
        'Membedakan energi pita lebar akibat kavitasi hidraulik dari ketidakseimbangan mekanikal',
        'Pengaturan ambang peringatan dan kritis yang disesuaikan dengan kekritisan aset',
      ],
    },
    industrialApplications: {
      en: [
        'Centrifugal pumps, boiler feed pumps, and slurry pumps',
        'Kiln ID/FD fans, cooling tower fans, and industrial blowers',
        'Centrifugal/screw compressors, gearboxes, and induction motors',
      ],
      id: [
        'Pompa sentrifugal, pompa umpan boiler, dan pompa slurry',
        'Fan ID/FD kiln, fan menara pendingin, dan blower industri',
        'Kompresor sentrifugal/screw, gearbox, dan motor induksi',
      ],
    },
    integrationPossibilities: {
      en: [
        '4-20 mA / Modbus RTU connection to existing PLC/DCS alarm panels',
        'OPC UA or MQTT streaming into plant historians and CMMS work-order triggers',
        'Direct attachment of FFT CSV spectra or trend snapshots into PALAPA (Mr. Palapa) for review',
      ],
      id: [
        'Koneksi 4-20 mA / Modbus RTU menuju panel alarm PLC/DCS eksisting',
        'Aliran data OPC UA atau MQTT ke historian pabrik dan sistem CMMS',
        'Unggah langsung file spektrum atau grafik tren ke PALAPA (Mr. Palapa) untuk tinjauan teknis',
      ],
    },
    expectedBenefits: {
      en: [
        'Earlier intervention window prior to catastrophic bearing seizure or seal blowout (site-validated)',
        'Eliminates unnecessary calendar-based overhauls on healthy rotating units',
        'Improves maintenance crew scheduling during planned plant windows',
      ],
      id: [
        'Jendela intervensi lebih awal sebelum kerusakan bearing berat atau pecahnya seal',
        'Mengurangi overhaul berbasis kalender yang tidak perlu pada mesin dalam kondisi sehat',
        'Meningkatkan efektivitas penjadwalan teknisi dan suku cadang saat jendela pemeliharaan terencana',
      ],
    },
    relatedProductIds: ['ind-vibration-sensors', 'ind-centrifugal-pumps', 'ind-multistage-pumps'],
    relatedSolutionIds: ['maintenance-reliability', 'industrial-technology'],
    serviceLink: 'maintenance-reliability',
  },
  {
    id: 'tech-thermography-ultrasound',
    categoryId: 'condition-monitoring',
    title: {
      en: 'Acoustic Ultrasound, Thermography & Oil Tribology Screening',
      id: 'Skrining Ultrasonik Akustik, Termografi & Tribologi Pelumas',
    },
    tagline: {
      en: 'Complementary multi-physics inspections covering electrical panels, steam traps, lubrication, and leaks.',
      id: 'Inspeksi multi-fisika pelengkap untuk panel listrik, steam trap, kondisi pelumasan, dan deteksi kebocoran.',
    },
    overview: {
      en: 'Vibration alone misses slow-speed friction, early lubrication starvation, compressed air leaks, steam trap blow-by, and electrical busbar hotspots. Combining ultrasound, infrared thermography, and oil analysis closes critical diagnostic blind spots.',
      id: 'Vibrasi saja dapat melewatkan gesekan putaran rendah, kekurangan pelumasan dini, kebocoran udara tekan, kegagalan steam trap, maupun titik panas panel listrik. Kombinasi ultrasonik, termografi inframerah, dan analisis oli menutup celah diagnostik tersebut.',
    },
    howItWorks: {
      en: [
        'Airborne & Structure-Borne Ultrasound detects high-frequency friction, corona/arcing, valve pass-by, and compressed air leaks.',
        'Infrared Thermography maps surface thermal profiles across switchgear terminations, couplings, refractory linings, and heat exchangers.',
        'Oil & Wear-Debris Analysis evaluates viscosity breakdown, water/particle contamination, and metallic wear elements.',
      ],
      id: [
        'Ultrasonik mendeteksi gesekan frekuensi tinggi, korona listrik, kebocoran internal valve, serta kebocoran udara tekan.',
        'Termografi inframerah memetakan profil panas pada terminal panel listrik, kopling, refraktori, dan heat exchanger.',
        'Analisis pelumas mengevaluasi penurunan viskositas, kontaminasi air/debu, dan partikel keausan logam.',
      ],
    },
    keyCapabilities: {
      en: [
        'Low-RPM bearing friction detection where conventional velocity vibration is weak',
        'Non-contact electrical hotspot and phase imbalance inspection under live load',
        'Compressed air & steam trap energy-waste leak quantification support',
      ],
      id: [
        'Deteksi gesekan bearing putaran rendah di mana sinyal kecepatan vibrasi konvensional lemah',
        'Inspeksi non-kontak titik panas listrik dan ketidakseimbangan fasa saat beroperasi penuh',
        'Dukungan kuantifikasi kebocoran udara tekan dan steam trap untuk efisiensi energi',
      ],
    },
    industrialApplications: {
      en: [
        'MV/LV switchgear, transformers, VFD cabinets, and motor terminal boxes',
        'Plant-wide compressed air headers and steam distribution condensate networks',
        'Heavy-duty kiln, crusher, and mill gearboxes and hydraulic power units',
      ],
      id: [
        'Panel MV/LV, trafo, kabinet VFD, dan kotak terminal motor',
        'Jaringan pipa udara tekan dan jalur kondensat uap pabrik',
        'Gearbox berat kiln, crusher, mill, serta unit tenaga hidraulik',
      ],
    },
    integrationPossibilities: {
      en: [
        'Route inspection checklists integrated into CMMS preventive task schedules',
        'Structured thermal & oil lab report interpretation uploaded directly into PALAPA',
        'Unified asset health scorecards inside VALNUSA Workspace',
      ],
      id: [
        'Daftar periksa inspeksi rute yang terhubung ke jadwal pemeliharaan CMMS',
        'Interpretasi foto termal dan laporan uji lab oli secara langsung di dalam PALAPA',
        'Rekam kesehatan aset terpadu di dalam VALNUSA Workspace',
      ],
    },
    expectedBenefits: {
      en: [
        'Early detection of electrical fire hazards and switchgear loose terminations',
        'Direct compressed air and steam energy savings once verified leaks are repaired',
        'Extended gearbox and bearing service life via proactive oil contamination control',
      ],
      id: [
        'Deteksi dini potensi bahaya panas berlebih pada instalasi kelistrikan',
        'Penghematan energi langsung pada sistem udara tekan dan uap setelah kebocoran diperbaiki',
        'Perpanjangan umur gearbox dan bearing melalui pengendalian kontaminasi pelumas',
      ],
    },
    relatedProductIds: ['ind-oil-water-filtration', 'ind-industrial-air-compressors', 'ind-switchgear-mcc'],
    relatedSolutionIds: ['maintenance-reliability', 'engineering-solutions'],
    serviceLink: 'maintenance-reliability',
  },
  {
    id: 'tech-predictive-ai',
    categoryId: 'predictive-ai-analytics',
    title: {
      en: 'Predictive Maintenance & PALAPA Industrial AI Analytics',
      id: 'Analitik Pemeliharaan Prediktif & Kecerdasan AI PALAPA',
    },
    tagline: {
      en: 'Translating multi-sensor trends, process conditions, and maintenance history into testable engineering hypotheses.',
      id: 'Mengubah tren multi-sensor, kondisi proses, dan riwayat pemeliharaan menjadi hipotesis rekayasa yang teruji.',
    },
    overview: {
      en: 'Predictive Maintenance & AI Analytics combine multivariate process telemetry (pressure, flow, temperature, current) with condition signals and structured engineering reasoning via PALAPA (Mr. Palapa) so teams act on true degradation signatures rather than noisy single-point alarms.',
      id: 'Analitik Pemeliharaan Prediktif & AI menggabungkan telemetri proses multivariat (tekanan, aliran, suhu, arus motor) dengan sinyal kondisi mesin dan penalaran rekayasa terstruktur melalui PALAPA (Mr. Palapa) agar tim bertindak berdasarkan degradasi nyata.',
    },
    howItWorks: {
      en: [
        'Aggregates rotating asset health telemetry alongside operating context (load %, valve position, fluid temp).',
        'Normalizes alarm baselines by operating regime so startup or partial-load shifts do not trigger false alarms.',
        'Applies PALAPA Engineering & Reliability Intelligence (Mr. Palapa) to rank candidate failure modes and list exact field checks.',
      ],
      id: [
        'Menggabungkan telemetri kesehatan mesin dengan konteks operasi aktual (persentase beban, bukaan valve, suhu fluida).',
        'Menormalisasi baseline sesuai mode operasi agar kondisi start-up atau beban rendah tidak memicu alarm palsu.',
        'Memanfaatkan kecerdasan PALAPA (Mr. Palapa) untuk memeringkat mode kegagalan kandidat dan langkah verifikasi lapangan.',
      ],
    },
    keyCapabilities: {
      en: [
        'Multivariate anomaly screening separating process upsets from mechanical degradation',
        'Transparent distinction between verified telemetry facts and statistical inferences',
        'Automated assembly of Preliminary Condition Assessment & Feasibility PDF Reports',
      ],
      id: [
        'Skrining anomali multivariat untuk memisahkan gangguan proses dari degradasi mekanis',
        'Pemisahan transparan antara fakta telemetri terverifikasi dan inferensi statistik',
        'Penyusunan otomatis Laporan PDF Condition Assessment dan Studi Kelayakan',
      ],
    },
    industrialApplications: {
      en: [
        'Critical single-point-of-failure process pumps, compressors, and turbines',
        'Multi-unit cooling, refrigeration, and power generation auxiliaries',
        'Chronic bad-actor reliability programs requiring cross-shift diagnostic consistency',
      ],
      id: [
        'Pompa proses, kompresor, dan turbin kritis tanpa unit cadangan',
        'Aset utilitas pendingin dan pembangkit dengan banyak unit operasi',
        'Program pemecahan masalah aset berulang yang membutuhkan konsistensi analisis lintas shift',
      ],
    },
    integrationPossibilities: {
      en: [
        'Ingests historian exports (CSV/JSON), datasheet PDFs, and inspection photos directly in PALAPA',
        'Links reliability scenarios directly to ROI / TCO / Payback investment calculators',
        'Supports phased brownfield rollout starting from top-criticality assets',
      ],
      id: [
        'Menerima ekspor data historian (CSV/JSON), datasheet PDF, dan foto inspeksi langsung di PALAPA',
        'Terhubung ke kalkulator ROI / TCO / Payback untuk menyusun justifikasi investasi',
        'Mendukung penerapan bertahap mulai dari aset paling kritis di pabrik',
      ],
    },
    expectedBenefits: {
      en: [
        'Fewer false-positive maintenance interventions through process-contextualized diagnostics',
        'Faster root-cause convergence for plant reliability and operations teams',
        'Clear financial accountability separating cash maintenance savings from downtime assumptions',
      ],
      id: [
        'Penurunan intervensi pemeliharaan akibat alarm palsu berkat konteks proses',
        'Percepatan penetapan akar masalah bagi tim keandalan dan operasi',
        'Akuntabilitas finansial jelas yang memisahkan penghematan kas dari asumsi downtime',
      ],
    },
    relatedProductIds: ['ind-vibration-sensors', 'ind-process-transmitters', 'ind-iiot-gateways'],
    relatedSolutionIds: ['maintenance-reliability', 'digitalization-iiot', 'business-technical-advisory'],
    serviceLink: 'maintenance-reliability',
  },
  {
    id: 'tech-iiot-telemetry',
    categoryId: 'industrial-iot-digitalization',
    title: {
      en: 'Brownfield IIoT Architecture, Edge Gateways & Data Historians',
      id: 'Arsitektur IIoT Brownfield, Gateway Edge & Data Historian',
    },
    tagline: {
      en: 'Safe read-only telemetry acquisition connecting legacy field assets to modern plant intelligence.',
      id: 'Akuisisi telemetri baca-saja yang aman untuk menghubungkan aset lama pabrik ke platform kecerdasan modern.',
    },
    overview: {
      en: 'Industrial IoT & Digitalization unlocks operational visibility across brownfield factories without risking existing PLC/DCS control stability. By combining industrial field gateways, segmented OT/IT boundaries, and structured historians, plant teams gain real-time performance context.',
      id: 'Industrial IoT & Digitalisasi membuka visibilitas operasi pada fasilitas brownfield tanpa mengorbankan stabilitas kontrol PLC/DCS eksisting. Melalui gateway industri, pemisahan jaringan OT/IT, dan historian terstruktur, tim pabrik memperoleh konteks kinerja secara waktu nyata.',
    },
    howItWorks: {
      en: [
        'Field Sensors & PLC/SCADA tags publish via industrial protocols (Modbus TCP/RTU, OPC UA, HART, WirelessHART/BLE/LoRaWAN).',
        'Edge Gateways buffer, timestamp, and filter telemetry locally with unidirectional / read-only OT-to-IT policies.',
        'Time-series storage and engineering analytics correlate energy, pressure, flow, and condition health KPIs.',
      ],
      id: [
        'Sensor lapangan dan tag PLC/SCADA mengirim data melalui protokol industri (Modbus, OPC UA, HART, atau nirkabel industri).',
        'Gateway edge menyangga, memberi stempel waktu, dan meneruskan data secara searah/baca-saja dengan kebijakan keamanan OT/IT.',
        'Basis data time-series dan analitik teknik mengkorelasikan KPI energi, tekanan, aliran, serta kesehatan aset.',
      ],
    },
    keyCapabilities: {
      en: [
        'Vendor-neutral protocol bridging (OPC UA, Modbus, MQTT, 4-20 mA retrofits)',
        'Local edge store-and-forward buffering during plant Wi-Fi/network interruptions',
        'Clean OT control isolation — zero unauthorized write-back to safety/interlock PLCs',
      ],
      id: [
        'Jembatan protokol netral vendor (OPC UA, Modbus, MQTT, serta sinyal 4-20 mA eksisting)',
        'Penyimpanan penyangga lokal (store-and-forward) saat koneksi jaringan terputus sementara',
        'Isolasi kontrol OT yang ketat tanpa akses tulis langsung ke PLC keselamatan pabrik',
      ],
    },
    industrialApplications: {
      en: [
        'Remote booster pump stations, water intakes, and utility substations',
        'Brownfield manufacturing lines lacking centralized energy & OEE visibility',
        'Multi-plant reliability engineering oversight from central technical teams',
      ],
      id: [
        'Stasiun pompa jarak jauh, intake air baku, dan gardu utilitas terpisah',
        'Lini manufaktur lama yang belum memiliki visibilitas energi dan OEE terpusat',
        'Pengawasan keandalan lintas pabrik oleh tim engineering pusat',
      ],
    },
    integrationPossibilities: {
      en: [
        'Complements existing Siemens, Allen-Bradley, Schneider, Yokogawa, or Emerson PLC/DCS layers',
        'Feeds energy and runtime telemetry into VALNUSA Universal Equipment & ROI Calculators',
        'Supports phased Phase 1 pilot validation before scaling plant-wide',
      ],
      id: [
        'Melengkapi infrastruktur PLC/DCS yang sudah terpasang di pabrik tanpa perlu penggantian total',
        'Memasok data energi dan jam operasi ke Kalkulator Teknik & ROI VALNUSA',
        'Mendukung validasi pilot Tahap 1 sebelum perluasan ke seluruh area pabrik',
      ],
    },
    expectedBenefits: {
      en: [
        'Eliminates manual clipboard rounds in hazardous, elevated, or remote utility zones',
        'Enables rapid energy & utility sub-metering verification (kWh per ton / m³)',
        'Preserves full control-network integrity through disciplined OT/IT separation',
      ],
      id: [
        'Mengurangi pencatatan manual pada area berbahaya, tinggi, atau utilitas jarak jauh',
        'Memungkinkan verifikasi cepat sub-metering energi spesifik pabrik',
        'Menjaga keandalan jaringan kontrol melalui pemisahan OT/IT yang disiplin',
      ],
    },
    relatedProductIds: ['ind-iiot-gateways', 'ind-process-transmitters', 'ind-analytical-instruments'],
    relatedSolutionIds: ['digitalization-iiot', 'industrial-technology'],
    serviceLink: 'iiot-digitalization',
  },
  {
    id: 'tech-smart-automation-vfd',
    categoryId: 'smart-automation-control',
    title: {
      en: 'Smart Actuation, Control Loops & VFD Affinity Automation',
      id: 'Aktuasi Cerdas, Loop Kontrol & Otomasi Afinitas VFD',
    },
    tagline: {
      en: 'Eliminating throttling energy losses and loop oscillation through matched valves, actuators, and drives.',
      id: 'Menghilangkan pemborosan energi throttling dan osilasi loop melalui keselarasan valve, aktuator, dan VFD.',
    },
    overview: {
      en: 'Smart Automation & Control unites correctly sized modulating control valves, smart digital positioners, Variable Frequency Drives (VFDs), and well-tuned PLC/DCS loops to hold tight process setpoints while cutting mechanical wear and electricity draw.',
      id: 'Otomasi Cerdas & Sistem Kontrol memadukan ukuran control valve yang tepat, smart digital positioner, Variable Frequency Drive (VFD), dan loop PLC/DCS yang tertala baik untuk menjaga kestabilan proses sekaligus menekan keausan dan konsumsi listrik.',
    },
    howItWorks: {
      en: [
        'Control Valve & Actuator Alignment matches Cv turndown and fail-safe torque to actual process differential pressures.',
        'VFD Speed Modulation varies pump or fan RPM according to process demand (via Affinity Laws, power scales with speed cubed on pure friction systems).',
        'Smart Positioner Diagnostics monitor stem friction, air supply pressure, and valve travel histogram for predictive valve service.',
      ],
      id: [
        'Penyelarasan Control Valve & Aktuator mencocokkan rentang Cv dan torsi pengaman terhadap beda tekanan aktual.',
        'Modulasi Kecepatan VFD mengatur putaran pompa atau fan mengikuti kebutuhan proses (mengacu Hukum Afinitas).',
        'Diagnostik Smart Positioner memantau gesekan stem, suplai udara instrumen, dan pola bukaan katup.',
      ],
    },
    keyCapabilities: {
      en: [
        'Pump affinity energy modeling vs. static head constraints (verified in VALNUSA Calculators)',
        'Control valve Cv/Kv verification preventing <20% oversized hunting or >85% choked operation',
        'Coordinated ESD isolation and PSV safety relief envelope protection',
      ],
      id: [
        'Pemodelan energi afinitas VFD yang memperhitungkan head statis sistem secara jujur',
        'Verifikasi Cv/Kv control valve guna mencegah hunting (<20% bukaan) atau kekurangan kapasitas (>85%)',
        'Koordinasi batas keselamatan katup ESD dan PSV proses',
      ],
    },
    industrialApplications: {
      en: [
        'Cooling water circulation, chilled water headers, and booster pumping stations',
        'Boiler feedwater, steam pressure letdown, and heat exchanger temperature loops',
        'Induced/forced draft kiln and boiler fan damper-to-VFD conversions',
      ],
      id: [
        'Sirkulasi air pendingin, header chilled water, dan stasiun pompa booster',
        'Kontrol air umpan boiler, penurunan tekanan uap, dan loop temperatur heat exchanger',
        'Konversi pengaturan damper fan menjadi kontrol kecepatan VFD pada kiln dan boiler',
      ],
    },
    integrationPossibilities: {
      en: [
        'Direct engineering check via VALNUSA Pump Hydraulics and Control Valve Cv Calculators',
        'Seamless pairing with skid-mounted PLC cabinets and soft-start/VFD MCC panels',
        'TCO / Payback modeling comparing VFD retrofit CAPEX against verified kWh savings',
      ],
      id: [
        'Verifikasi langsung melalui Kalkulator Pompa & Control Valve Cv VALNUSA',
        'Integrasi mulus dengan kabinet PLC skid maupun panel MCC/VFD eksisting',
        'Pemodelan TCO / Payback membandingkan CAPEX retrofit VFD dengan penghematan kWh terukur',
      ],
    },
    expectedBenefits: {
      en: [
        'Substantial pumping/fan electricity savings where throttling or bypass losses currently exist',
        'Elimination of control valve cavitation, water hammer, and process oscillation',
        'Reduced soft-start electrical inrush and mechanical coupling shock',
      ],
      id: [
        'Penghematan listrik pompa/fan yang nyata pada sistem yang sebelumnya mengalami kerugian throttling',
        'Penurunan kavitasi control valve, water hammer, dan osilasi variabel proses',
        'Arus start motor lebih halus dan beban kejut kopling mekanikal jauh berkurang',
      ],
    },
    relatedProductIds: [
      'ind-pneumatic-control-valves',
      'ind-positioners',
      'ind-centrifugal-pumps',
      'ind-psv',
    ],
    relatedSolutionIds: ['automation-control', 'engineering-solutions', 'business-technical-advisory'],
    serviceLink: 'engineering-solutions',
  },
];

/* ============================================================================
 * 5. INTEGRATED ENGINEERING SOLUTIONS (BRIDGE: PRODUCTS + TECHNOLOGIES)
 * ========================================================================== */
export interface IntegratedBridgeSolution {
  id: string;
  title: BilingualText;
  domainLabel: BilingualText;
  challenges: BilingualText;
  engineeringApproach: BilingualText;
  relevantProducts: { en: string[]; id: string[] };
  applicableTechnologies: { en: string[]; id: string[] };
  expectedBenefits: { en: string[]; id: string[] };
  relatedSystemId?: string;
  targetService: ServiceModuleId;
}

export const INTEGRATED_ENGINEERING_SOLUTIONS: IntegratedBridgeSolution[] = [
  {
    id: 'ies-smart-pumping-vfd',
    title: {
      en: 'VFD-Controlled Smart Pumping & Condition Monitoring Package',
      id: 'Paket Pemompaan Cerdas Terkendali VFD & Pemantauan Kondisi',
    },
    domainLabel: { en: 'Hydraulics + Automation + Reliability', id: 'Hidraulik + Otomasi + Keandalan' },
    challenges: {
      en: 'High electricity spend from throttled discharge valves paired with chronic mechanical seal and cavitation failures.',
      id: 'Pemborosan listrik akibat pencekikan valve disertai kerusakan mechanical seal dan kavitasi berulang.',
    },
    engineeringApproach: {
      en: 'Match centrifugal pump hydraulics to system resistance, replace heavy valve throttling with cascade VFD speed modulation, and add suction pressure + vibration health sensors.',
      id: 'Menyelaraskan kurva pompa sentrifugal dengan resistansi sistem, mengganti throttling dengan modulasi VFD, serta menambahkan sensor tekanan hisap dan vibrasi.',
    },
    relevantProducts: {
      en: ['Centrifugal / Multistage Pumps', 'Check & Isolation Valves', 'Process Pressure Transmitters', 'Triaxial Vibration Sensors'],
      id: ['Pompa Sentrifugal / Multistage', 'Check & Isolation Valve', 'Transmitter Tekanan Proses', 'Sensor Vibrasi Triaksial'],
    },
    applicableTechnologies: {
      en: ['VFD Affinity Energy Control', 'Online Cavitation & Bearing Condition Monitoring', 'Automated Energy & TCO Tracking'],
      id: ['Kontrol Energi Afinitas VFD', 'Pemantauan Kavitasi & Bearing Online', 'Pelacakan Energi & TCO Otomatis'],
    },
    expectedBenefits: {
      en: ['Reduced specific pumping power (kWh/m³)', 'Extended seal and bearing operating life', 'Protected against dry-run and low-NPSH operation'],
      id: ['Penurunan daya spesifik pemompaan (kWh/m³)', 'Umur seal dan bearing lebih panjang', 'Terlindung dari operasi kering dan kondisi NPSH rendah'],
    },
    relatedSystemId: 'sys-booster-pumping-skid',
    targetService: 'engineering-solutions',
  },
  {
    id: 'ies-chemical-dosing-automation',
    title: {
      en: 'Precision Chemical Dosing & Closed-Loop Process Skid',
      id: 'Skid Dosing Kimia Presisi & Kontrol Loop Tertutup',
    },
    domainLabel: { en: 'Dosing + Instrumentation + Control', id: 'Dosing + Instrumentasi + Kontrol' },
    challenges: {
      en: 'Manual stroke adjustments causing reagent over-dosing, off-spec water/process pH, and pulsation damage to piping.',
      id: 'Penyetelan manual memicu pemborosan bahan kimia, penyimpangan pH proses, dan getaran pulsasi pada pipa.',
    },
    engineeringApproach: {
      en: 'Combine duty/standby metering pumps with pulsation dampeners, calibration columns, backpressure/relief valves, and proportional flow/pH PLC loop automation.',
      id: 'Memadukan pompa dosing duty/standby dengan peredam pulsasi, kolom kalibrasi, relief valve, dan otomasi loop PLC berbasis rasio aliran atau pH.',
    },
    relevantProducts: {
      en: ['Chemical Dosing Pumps', 'Pressure Relief & Backpressure Valves', 'Analytical pH & Flow Transmitters', 'Duplex Basket Strainers'],
      id: ['Pompa Dosing Kimia', 'Relief & Backpressure Valve', 'Transmitter pH & Flowmeter', 'Duplex Strainer'],
    },
    applicableTechnologies: {
      en: ['Closed-Loop Proportional PID Control', 'IIoT Tank Level & Flow Verification Telemetry'],
      id: ['Kontrol PID Proporsional Loop Tertutup', 'Telemetri IIoT Level Tangki & Verifikasi Aliran'],
    },
    expectedBenefits: {
      en: ['Lower annual chemical consumption via accurate dosing', 'Safer operator isolation from corrosive reagents', 'Consistent compliance with process & effluent targets'],
      id: ['Penghematan konsumsi bahan kimia tahunan', 'Keselamatan operator lebih terjaga dari paparan bahan korosif', 'Kepatuhan konsisten terhadap target mutu proses dan limbah'],
    },
    relatedSystemId: 'sys-chemical-dosing-skid',
    targetService: 'technical-assistant',
  },
  {
    id: 'ies-rotating-iiot-pdm',
    title: {
      en: 'Critical Rotating Equipment IIoT & Predictive Reliability System',
      id: 'Sistem IIoT & Keandalan Prediktif Rotating Equipment Kritis',
    },
    domainLabel: { en: 'Condition Sensors + Edge IIoT + RCM', id: 'Sensor Kondisi + Edge IIoT + RCM' },
    challenges: {
      en: 'Unexpected bearing failures on pumps, fans, and compressors occurring between quarterly manual inspection routes.',
      id: 'Kerusakan mendadak pada bearing pompa, fan, dan kompresor di antara jadwal inspeksi manual berkala.',
    },
    engineeringApproach: {
      en: 'Instrument top-criticality assets with triaxial vibration & temperature sensors wired/wireless into read-only edge gateways, contextualized with process load.',
      id: 'Memasang sensor vibrasi triaksial dan suhu pada aset paling kritis melalui gateway edge baca-saja yang dikorelasikan dengan beban proses.',
    },
    relevantProducts: {
      en: ['Triaxial Vibration Sensors', 'Industrial Edge Gateways', 'Surface & Bearing RTD Temperature Probes'],
      id: ['Sensor Vibrasi Triaksial', 'Gateway Edge Industri', 'Probe Temperatur RTD Bearing'],
    },
    applicableTechnologies: {
      en: ['Condition Monitoring & FFT Screening', 'Predictive Anomaly Contextualization via PALAPA', 'Read-Only OT/IT Historian Integration'],
      id: ['Pemantauan Kondisi & Skrining FFT', 'Kontekstualisasi Anomali Prediktif via PALAPA', 'Integrasi Historian OT/IT Baca-Saja'],
    },
    expectedBenefits: {
      en: ['Advance maintenance planning lead time before functional failure', 'Targeted repairs instead of blind teardown overhauls', 'Auditable ROI separating cash savings from downtime risk'],
      id: ['Waktu persiapan pemeliharaan lebih dini sebelum kegagalan fungsi', 'Perbaikan tepat sasaran menggantikan pembongkaran menyeluruh', 'ROI auditable yang memisahkan penghematan kas dan risiko downtime'],
    },
    relatedSystemId: 'sys-vibration-pdm-retrofit',
    targetService: 'maintenance-reliability',
  },
  {
    id: 'ies-compressed-air-optimization',
    title: {
      en: 'Compressed Air Audit, Dryer Conditioning & Header Control Package',
      id: 'Paket Audit Udara Tekan, Pengondisian Pengering & Kontrol Header',
    },
    domainLabel: { en: 'Compressors + Thermal + Telemetry', id: 'Kompresor + Termal + Telemetri' },
    challenges: {
      en: 'Elevated specific power consumption, moisture carryover damaging pneumatic positioners, and air leaks across distribution headers.',
      id: 'Konsumsi daya kompresor berlebih, kontaminasi uap air yang merusak positioner pneumatik, serta kebocoran jaringan pipa.',
    },
    engineeringApproach: {
      en: 'Combine staged compressor sequencing, coalescing filtration & dryer conditioning, ultrasonic leak audits, and dew-point/flow sub-metering.',
      id: 'Menggabungkan pengaturan sequencing kompresor, filtrasi koalesen dan pengering, audit kebocoran ultrasonik, serta sub-metering titik embun dan aliran.',
    },
    relevantProducts: {
      en: ['Industrial Screw Compressors', 'Compressed Air Coalescing Filters & Dryers', 'Pressure & Flow Meters', 'Pneumatic Isolation Valves'],
      id: ['Kompresor Screw Industri', 'Filter Koalesen & Pengering Udara', 'Flowmeter & Sensor Tekanan', 'Isolation Valve Pneumatik'],
    },
    applicableTechnologies: {
      en: ['Ultrasonic Air Leak Detection', 'Compressor Specific Power & Dew-Point Analytics', 'VFD Load-Matching Sequencing'],
      id: ['Deteksi Kebocoran Udara Ultrasonik', 'Analitik Daya Spesifik & Dew-Point Kompresor', 'Sequencing Pencocokan Beban VFD'],
    },
    expectedBenefits: {
      en: ['Lower kW/(Nm³/min) plant compressed air cost', 'Clean dry instrument air protecting control valves & actuators', 'Stable plant header pressure during peak pneumatic demand'],
      id: ['Penurunan biaya daya per Nm³/menit udara tekan pabrik', 'Udara instrumen bersih dan kering melindungi valve serta aktuator', 'Tekanan header lebih stabil saat beban puncak'],
    },
    relatedSystemId: 'sys-instrument-air-package',
    targetService: 'engineering-solutions',
  },
  {
    id: 'ies-thermal-heat-recovery',
    title: {
      en: 'Industrial Heat Exchange Conditioning & Fouling Surveillance',
      id: 'Sistem Penukar Panas Industri & Pengawasan Fouling Termal',
    },
    domainLabel: { en: 'Thermal + Instrumentation + Analytics', id: 'Termal + Instrumentasi + Analitik' },
    challenges: {
      en: 'Unnoticed heat exchanger fouling forcing higher cooling water pumping power or excessive steam heating demand.',
      id: 'Fouling pada heat exchanger yang tidak terdeteksi memaksa pemompaan air pendingin atau konsumsi uap berlebih.',
    },
    engineeringApproach: {
      en: 'Integrate shell & tube or plate heat exchangers with differential pressure & multi-point RTD monitoring and automated U-value / LMTD degradation tracking.',
      id: 'Mengintegrasikan heat exchanger shell & tube atau pelat dengan sensor beda tekanan, RTD multi-titik, serta pelacakan degradasi LMTD dan koefisien U.',
    },
    relevantProducts: {
      en: ['Shell & Tube / Plate Heat Exchangers', 'Temperature & Differential Pressure Transmitters', 'Self-Cleaning & Duplex Strainers', 'Modulating Thermal Control Valves'],
      id: ['Heat Exchanger Shell & Tube / Pelat', 'Transmitter Temperatur & Beda Tekanan', 'Strainer Duplex & Otomatis', 'Control Valve Modulasi Termal'],
    },
    applicableTechnologies: {
      en: ['LMTD & Overall U-Value Thermal Duty Modeling', 'Condition-Based Cleaning Interval Scheduling'],
      id: ['Pemodelan Beban Termal LMTD & Koefisien U', 'Penjadwalan Pembersihan Berbasis Kondisi'],
    },
    expectedBenefits: {
      en: ['Sustained heat recovery efficiency across production campaigns', 'Condition-timed chemical/mechanical cleaning instead of guesswork', 'Protected downstream temperature limits'],
      id: ['Efisiensi pemulihan panas terjaga sepanjang siklus produksi', 'Jadwal pembersihan tepat waktu berdasarkan data degradasi termal', 'Batas temperatur proses hilir tetap terjaga'],
    },
    relatedSystemId: 'sys-lube-oil-thermal-skid',
    targetService: 'technical-assistant',
  },
  {
    id: 'ies-overpressure-esd-safety',
    title: {
      en: 'Process Overpressure Relief & Emergency Shutdown Integrity',
      id: 'Integritas Proteksi Tekanan Berlebih (PSV) & Sistem Shutdown Darurat',
    },
    domainLabel: { en: 'Safety Valves + ESD + Engineering', id: 'Katup Pengaman + ESD + Rekayasa' },
    challenges: {
      en: 'Uncertain PSV orifice capacity following plant debottlenecking or slow-acting isolation valves during abnormal process events.',
      id: 'Kapasitas orifis PSV belum ditinjau ulang pasca perubahan kapasitas pabrik atau katup isolasi kurang responsif saat kondisi darurat.',
    },
    engineeringApproach: {
      en: 'Screen relief scenarios against API 520 orifice criteria, verify backpressure margins, and pair with fail-safe actuated ESD isolation and partial-stroke position feedback.',
      id: 'Menskrining skenario pelepasan tekanan mengacu kriteria API 520, memverifikasi tekanan balik, dan memadukan katup ESD fail-safe beserta umpan balik posisi.',
    },
    relevantProducts: {
      en: ['Pressure Safety Valves (PSV)', 'Rupture Disc Assemblies', 'Pneumatic/Hydraulic ESD Shutdown Valves', 'Smart Positioners & Limit Switches'],
      id: ['Pressure Safety Valve (PSV)', 'Rakitan Rupture Disc', 'Katup Shutdown Darurat (ESD)', 'Smart Positioner & Sakelar Posisi'],
    },
    applicableTechnologies: {
      en: ['API 520 / 526 Preliminary Orifice Screening', 'Automated Valve Travel & Fail-Safe Verification'],
      id: ['Skrining Orifis Awal Mengacu API 520 / 526', 'Verifikasi Pergerakan Katup & Keandalan Fail-Safe'],
    },
    expectedBenefits: {
      en: ['Structured pre-engineering visibility for Process Hazard Analysis (PHA/HAZOP)', 'Traceable relief device sizing records inside VALNUSA Workspace', 'Higher mechanical & operational safety assurance'],
      id: ['Visibilitas pra-rekayasa yang terstruktur bagi kajian PHA/HAZOP', 'Dokumentasi ukuran katup pengaman tersimpan rapi di VALNUSA Workspace', 'Jaminan keselamatan mekanikal dan proses lebih tinggi'],
    },
    targetService: 'technical-assistant',
  },
];

/* ============================================================================
 * 6. KNOWLEDGE CENTER — 7 CATEGORIES + FULL ARTICLE DETAIL CONTENT
 * ========================================================================== */
export interface KnowledgeCategoryMeta {
  id: KnowledgeCategoryId;
  name: BilingualText;
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategoryMeta[] = [
  { id: 'industrial-insights', name: { en: 'Industrial Insights', id: 'Wawasan Industri' } },
  { id: 'engineering-knowledge', name: { en: 'Engineering Knowledge', id: 'Pengetahuan Rekayasa' } },
  { id: 'maintenance-reliability', name: { en: 'Maintenance & Reliability', id: 'Pemeliharaan & Keandalan' } },
  { id: 'technology-trends', name: { en: 'Technology Trends', id: 'Tren Teknologi' } },
  { id: 'digital-transformation', name: { en: 'Digital Transformation', id: 'Transformasi Digital' } },
  { id: 'business-leadership', name: { en: 'Business & Leadership', id: 'Bisnis & Kepemimpinan' } },
  { id: 'research-case-studies', name: { en: 'Research & Case Studies', id: 'Riset & Studi Kasus' } },
];

export interface InsightArticle {
  id: string;
  categoryId: KnowledgeCategoryId;
  category: BilingualText;
  readTime: string;
  publishedDate: string;
  featured?: boolean;
  title: BilingualText;
  summary: BilingualText;
  body: { en: string[]; id: string[] };
  keyTakeaways: { en: string[]; id: string[] };
  serviceId: ServiceModuleId;
  starterPrompt: string;
}

export const INSIGHTS_ARTICLES: InsightArticle[] = [
  {
    id: 'ins-rca-levels',
    categoryId: 'maintenance-reliability',
    category: { en: 'Maintenance & Reliability', id: 'Pemeliharaan & Keandalan' },
    readTime: '6 min read',
    publishedDate: 'Engineering Standard Note',
    featured: true,
    title: {
      en: 'Separating Direct Measurements from Root-Cause Hypotheses in Rotating Equipment Diagnostics',
      id: 'Memisahkan Pengukuran Langsung dan Hipotesis Akar Masalah pada Diagnostik Rotating Equipment',
    },
    summary: {
      en: 'Why elevated bearing housing vibration or temperature alone cannot confirm a single fault without RPM, process load, and field inspection verification.',
      id: 'Mengapa peningkatan vibrasi atau temperatur bearing saja belum cukup menetapkan satu akar masalah tanpa konteks RPM, beban proses, dan verifikasi lapangan.',
    },
    body: {
      en: [
        'In industrial reliability engineering, jumping directly from a single elevated sensor alarm to an expensive mechanical teardown is one of the most common sources of wasted maintenance budget. A sensor only measures a local physical signal—never the complete failure story.',
        'At VALNUSA, PALAPA (Mr. Palapa) enforces a strict four-level diagnostic chain across every troubleshooting engagement: Level 1 (Direct Measurement), Level 2 (Indirect Signal Indication), Level 3 (Contextual Condition Inference), and Level 4 (Confirmed Physical Diagnosis).',
        'For example, broadband high-frequency vibration near a centrifugal pump suction flange alongside recurring 6-week mechanical seal leaks points strongly toward insufficient Net Positive Suction Head Available (NPSHa) or seal-chamber flashing—especially in 85 °C hot fluid service. Yet without measuring suction pressure, fluid temperature, vapor pressure, and flow rate relative to Best Efficiency Point (BEP), misalignment, recirculation, or strainer fouling remain viable competing hypotheses.',
        'Structuring field verification in this disciplined sequence empowers plant engineers to verify inexpensive non-invasive parameters first—confirming whether hydraulic process conditions or mechanical rotor alignment require correction before opening the casing.',
      ],
      id: [
        'Dalam rekayasa keandalan industri, melompat langsung dari satu angka alarm sensor menuju pembongkaran mesin yang mahal sering kali memicu pemborosan anggaran pemeliharaan. Sensor hanya mengukur sinyal fisik lokal—bukan keseluruhan cerita kegagalan.',
        'Di VALNUSA, PALAPA (Mr. Palapa) menerapkan empat tingkat disiplin diagnostik pada setiap sesi analisis: Level 1 (Pengukuran Langsung), Level 2 (Indikasi Sinyal Tidak Langsung), Level 3 (Inferensi Kondisi Berkonteks), dan Level 4 (Diagnosis Fisik Terkonfirmasi).',
        'Sebagai contoh, vibrasi frekuensi tinggi di dekat flensa hisap pompa sentrifugal yang disertai kebocoran mechanical seal berulang setiap 6 minggu pada fluida 85 °C mengarah kuat pada kurangnya Net Positive Suction Head Available (NPSHa) atau flashing. Namun tanpa mengukur tekanan hisap aktual, temperatur, dan laju alir relatif terhadap BEP, misalignment atau saringan tersumbat tetap harus diverifikasi sebagai hipotesis pembanding.',
        'Dengan menyusun verifikasi lapangan secara berurutan, tim teknik dapat memeriksa parameter non-invasif berbiaya rendah terlebih dahulu sebelum memutuskan pembongkaran unit.',
      ],
    },
    keyTakeaways: {
      en: [
        'Level 1 (Direct Measurement) vs. Level 4 (Confirmed Physical Diagnosis)',
        'Correlating suction/discharge pressure and flow stability with vibration trends',
        'Structuring safe field verification before major disassembly',
      ],
      id: [
        'Membedakan Pengukuran Langsung (Level 1) dari Diagnosis Terkonfirmasi (Level 4)',
        'Mengkorelasikan tekanan hisap/tekan dan kestabilan aliran dengan tren vibrasi',
        'Menyusun langkah verifikasi lapangan sebelum pembongkaran besar',
      ],
    },
    serviceId: 'maintenance-reliability',
    starterPrompt:
      'Walk through a structured Level 1 to Level 4 verification checklist before concluding root cause on a rotating equipment vibration and temperature rise case.',
  },
  {
    id: 'ins-roi-governance',
    categoryId: 'business-leadership',
    category: { en: 'Business & Leadership', id: 'Bisnis & Kepemimpinan' },
    readTime: '5 min read',
    publishedDate: 'Financial Governance Brief',
    title: {
      en: 'Avoiding Double Counting in Condition Monitoring & Reliability ROI Models',
      id: 'Menghindari Penghitungan Ganda dalam Model ROI Condition Monitoring & Keandalan',
    },
    summary: {
      en: 'How to distinguish direct cash maintenance savings from avoided production loss when presenting industrial technology CAPEX cases to management.',
      id: 'Cara memisahkan penghematan biaya pemeliharaan tunai dari nilai potensi produksi yang terselamatkan saat mengajukan proposal CAPEX ke manajemen.',
    },
    body: {
      en: [
        'Many reliability and IIoT technology business cases stall in executive finance committees not because the underlying engineering is weak, but because the financial spreadsheet blurs accounting boundaries.',
        'A transparent model separates three distinct value streams: (1) Direct Cash Savings (reduced spare parts, outsourced repair labor, and verified electricity savings), (2) Annual Operating Costs (subscriptions, calibration, sensor maintenance), and (3) Non-Cash Avoided Production Losses.',
        'Avoided production losses only carry economic weight when the monitored machine sits on a true plant bottleneck without active standby redundancy and when unmet market demand exists for the extra operating hours.',
        'Presenting Conservative, Moderate, and Optimistic sensitivity scenarios—while listing unverified assumptions openly—builds immediate credibility between maintenance leadership and CFO teams.',
      ],
      id: [
        'Banyak proposal bisnis teknologi keandalan dan IIoT tertahan di komite keuangan eksekutif bukan karena lemahnya rekayasa, melainkan karena perhitungan finansialnya mencampurkan batas akuntansi yang berbeda.',
        'Model yang transparan selalu memisahkan tiga komponen nilai: (1) Penghematan Kas Langsung (suku cadang, jasa perbaikan luar, dan efisiensi listrik), (2) OPEX Tahunan (kalibrasi, pemeliharaan sensor, langganan), serta (3) Potensi Kerugian Produksi yang Terhindarkan.',
        'Nilai kerugian produksi yang terselamatkan hanya relevan secara ekonomi jika mesin berada di jalur bottleneck tanpa pompa/kompresor standby dan terdapat permintaan pasar yang menyerap jam operasi tambahan tersebut.',
        'Menyajikan skenario sensitivitas Konservatif, Moderat, dan Optimis secara terbuka membangun kepercayaan antara tim teknik dan manajemen keuangan.',
      ],
    },
    keyTakeaways: {
      en: [
        'Gross Benefit vs. Annual OPEX vs. Net Annual Benefit',
        'Accounting for active standby redundancy before claiming production loss savings',
        'Conservative, Moderate, and Optimistic sensitivity tables',
      ],
      id: [
        'Membedakan Gross Benefit, OPEX tahunan, dan Net Annual Benefit',
        'Memperhitungkan unit standby sebelum mengklaim nilai avoided production loss',
        'Menyusun tabel sensitivitas skenario Konservatif, Moderat, dan Optimis',
      ],
    },
    serviceId: 'business-advisory',
    starterPrompt:
      'Explain how to structure a transparent CAPEX, OPEX, and downtime sensitivity model for an industrial monitoring project without double counting benefits.',
  },
  {
    id: 'ins-iiot-brownfield',
    categoryId: 'digital-transformation',
    category: { en: 'Digital Transformation', id: 'Transformasi Digital' },
    readTime: '6 min read',
    publishedDate: 'Digital Architecture Note',
    title: {
      en: 'Designing Phased Brownfield IIoT Pilots Without Disrupting Plant Control Networks',
      id: 'Merancang Pilot IIoT pada Pabrik Eksisting Tanpa Mengganggu Jaringan Kontrol',
    },
    summary: {
      en: 'Practical decision gates for matching sensor specifications, wireless/wired gateways, and OT/IT boundaries to real factory conditions.',
      id: 'Tahapan pengambilan keputusan untuk menyelaraskan spesifikasi sensor, gateway, dan batasan jaringan OT/IT dengan kondisi nyata pabrik.',
    },
    body: {
      en: [
        'Existing brownfield industrial facilities rarely benefit from sweeping "rip-and-replace" digitalization mandates. Plant engineers need non-intrusive telemetry architectures that respect legacy PLC/DCS stability and operational safety boundaries.',
        'A practical Phase 1 pilot concentrates on 5 to 15 high-criticality assets—such as bottleneck slurry pumps, kiln fans, or main plant air compressors—where failure cost is highest.',
        'Before procuring sensors, confirm physical realities: maximum mounting surface temperature, IP dust/water ingress rating, hazardous Ex/ATEX zone rules, battery vs. 24 VDC power accessibility, and whether the sensor bandwidth actually covers target bearing or gearmesh frequencies.',
      ],
      id: [
        'Fasilitas industri eksisting jarang diuntungkan oleh proyek digitalisasi yang memaksakan penggantian sistem kontrol secara menyeluruh. Tim pabrik membutuhkan arsitektur telemetri yang tidak mengganggu keandalan PLC/DCS lama.',
        'Pilot Tahap 1 yang efektif sebaiknya berfokus pada 5 hingga 15 aset paling kritis—seperti pompa slurry utama, fan kiln, atau kompresor udara sentral—di mana dampak kegagalan paling terasa.',
        'Sebelum membeli perangkat keras, pastikan kesesuaian fisik di lapangan: suhu maksimum permukaan pemasangan, rating IP debu/air, aturan zona berbahaya Ex, ketersediaan catu daya, serta kecukupan bandwidth frekuensi sensor terhadap frekuensi kerusakan target.',
      ],
    },
    keyTakeaways: {
      en: [
        'Selecting critical bottleneck assets for Phase 1 pilot validation',
        'Checking environmental IP/Ex ratings and sampling frequency adequacy',
        'Separating read-only telemetry paths from control interlock networks',
      ],
      id: [
        'Memilih aset bottleneck kritis untuk validasi pilot Tahap 1',
        'Memeriksa rating lingkungan IP/Ex dan kecukupan frekuensi sampling sensor',
        'Memisahkan jalur telemetri baca-saja dari jaringan kontrol keselamatan',
      ],
    },
    serviceId: 'iiot-digitalization',
    starterPrompt:
      'Outline technical and operational readiness gates for a Phase 1 IIoT condition monitoring pilot on critical plant assets.',
  },
  {
    id: 'ins-vfd-vs-throttling',
    categoryId: 'engineering-knowledge',
    category: { en: 'Engineering Knowledge', id: 'Pengetahuan Rekayasa' },
    readTime: '5 min read',
    publishedDate: 'Hydraulics & Energy Guide',
    title: {
      en: 'VFD Speed Control vs. Valve Throttling: Evaluating Static Head Constraints Honestly',
      id: 'Kontrol Kecepatan VFD vs. Throttling Valve: Memahami Pengaruh Static Head Secara Jujur',
    },
    summary: {
      en: 'Why cube-law affinity energy savings depend heavily on the ratio of static lift to system friction head.',
      id: 'Mengapa penghematan energi hukum pangkat tiga (cube law) sangat bergantung pada rasio antara static head dan rugi gesek sistem.',
    },
    body: {
      en: [
        'The Pump Affinity Laws state that power varies with the cube of rotational speed (P2 / P1 = (N2 / N1)^3)—a relationship frequently quoted to promise dramatic 40–50% electricity savings from Variable Frequency Drives (VFDs).',
        'However, the cube law strictly holds only in closed-loop friction-dominated circuits (such as chilled water or closed cooling loops) where static elevation head is zero. In high-static-head systems—like boiler feedwater or tall vessel transfer—reducing speed too aggressively pushes the pump operating point away from Best Efficiency Point or fails to overcome static lift altogether.',
        'Evaluating both hydraulic power (rho * g * Q * H / 3,600,000) and actual system curve geometry inside the VALNUSA Engineering Calculator ensures realistic payback forecasts before capital approval.',
      ],
      id: [
        'Hukum Afinitas Pompa menyatakan bahwa kebutuhan daya berbanding lurus dengan pangkat tiga kecepatan putar—rumus yang sering digunakan untuk menjanjikan penghematan listrik hingga 40–50% melalui pemasangan VFD.',
        'Namun hukum pangkat tiga tersebut hanya berlaku akurat pada sistem sirkulasi tertutup yang didominasi rugi gesek (seperti chilled water) dengan static head mendekati nol. Pada sistem dengan static head tinggi—seperti umpan boiler atau transfer ke tangki tinggi—penurunan putaran berlebih justru menurunkan efisiensi pompa atau gagal mencapai tekanan tujuan.',
        'Mengevaluasi daya hidraulik serta kurva sistem aktual di dalam Kalkulator Rekayasa VALNUSA memastikan proyeksi payback tetap realistis sebelum investasi disetujui.',
      ],
    },
    keyTakeaways: {
      en: [
        'Closed-loop friction systems yield the strongest VFD payback',
        'High static-head systems constrain minimum allowable VFD speed',
        'Always include VFD drive losses (~2–4%) and part-load motor efficiency',
      ],
      id: [
        'Sistem sirkulasi tertutup berbasis gesekan memberikan payback VFD terbaik',
        'Sistem dengan static head tinggi membatasi batas minimum putaran VFD',
        'Selalu perhitungkan rugi daya VFD (~2–4%) dan efisiensi motor pada beban parsial',
      ],
    },
    serviceId: 'engineering-solutions',
    starterPrompt:
      'Analyze when a VFD retrofit outperforms discharge valve throttling or impeller trimming for our pumping system, accounting for static vs. friction head.',
  },
  {
    id: 'ins-sensor-limits',
    categoryId: 'technology-trends',
    category: { en: 'Technology Trends', id: 'Tren Teknologi' },
    readTime: '4 min read',
    publishedDate: 'Technology Assessment Note',
    title: {
      en: 'Evaluating Industrial Smart Sensors Beyond Marketing Claims',
      id: 'Mengevaluasi Sensor Cerdas Industri Melampaui Klaim Pemasaran',
    },
    summary: {
      en: 'A practical engineering framework for comparing wireless IIoT nodes, continuous protection racks, and complementary NDT tools.',
      id: 'Kerangka evaluasi praktis untuk membandingkan sensor IIoT nirkabel, sistem proteksi kontinu, dan alat uji NDT pelengkap.',
    },
    body: {
      en: [
        'As wireless IIoT condition sensors proliferate across heavy industry, maintenance teams face competing claims around battery life, edge AI, and universal fault prediction.',
        'Objective technology selection separates snapshot battery-powered sensors (ideal for balance-of-plant pumps and fans) from wired API 670-class continuous protection systems required on high-speed turbomachinery.',
        'Understanding sampling intervals, Fmax frequency range, mounting rigidity, and gateway backhaul limits prevents unpleasant surprises after pilot installation.',
      ],
      id: [
        'Seiring maraknya sensor kondisi IIoT nirkabel di industri berat, tim pemeliharaan sering dihadapkan pada klaim masa pakai baterai, AI edge, hingga prediksi kerusakan universal.',
        'Pemilihan teknologi yang objektif memisahkan sensor nirkabel berdaya baterai (cocok untuk pompa dan fan pendukung) dari sistem proteksi kontinu berkabel pada mesin turbin berkecepatan tinggi.',
        'Memahami interval sampling, rentang frekuensi Fmax, metode pemasangan baut/magnet, serta batas jaringan gateway mencegah kekecewaan setelah instalasi pilot.',
      ],
    },
    keyTakeaways: {
      en: [
        'Match sensor Fmax and mounting method to target defect frequencies',
        'Do not replace API-class trip protection racks with non-safety wireless nodes',
        'Validate alert accuracy against physical inspections during pilot phase',
      ],
      id: [
        'Cocokkan rentang Fmax dan metode pemasangan sensor dengan frekuensi cacat target',
        'Jangan menggantikan sistem proteksi trip kritis dengan sensor nirkabel pemantauan',
        'Validasi akurasi peringatan terhadap hasil inspeksi fisik selama masa pilot',
      ],
    },
    serviceId: 'iiot-digitalization',
    starterPrompt:
      'Help compare wireless IIoT vibration sensors versus wired continuous monitoring for our specific rotating asset list and operating speeds.',
  },
  {
    id: 'ins-southeast-asia-reliability',
    categoryId: 'industrial-insights',
    category: { en: 'Industrial Insights', id: 'Wawasan Industri' },
    readTime: '5 min read',
    publishedDate: 'Regional Industrial Outlook',
    title: {
      en: 'Integrated Engineering & Reliability Readiness Across Nusantara Heavy & Process Industries',
      id: 'Kesiapan Rekayasa Terpadu & Keandalan Aset di Sektor Industri Strategis Nusantara',
    },
    summary: {
      en: 'How bridging engineering fundamentals, practical automation, and business literacy accelerates plant competitiveness.',
      id: 'Bagaimana memadukan dasar rekayasa, otomasi praktis, dan literasi bisnis mempercepat daya saing pabrik.',
    },
    body: {
      en: [
        'Across mining, smelting, palm oil refining, fertilizer, cement, and power generation, operational competitiveness increasingly hinges on asset availability and energy efficiency per ton of output rather than hardware capex alone.',
        'VALNUSA (Values of Nusantara) is built around the philosophy "Advancing Technology. Developing People. Building Nation."—equipping engineers and managers with both deterministic engineering tools and structured intelligence via PALAPA (mr-palapa.ai.studio).',
        'By connecting field realities with disciplined commercial analysis ("Think Big. Start Small. Build to Last."), industrial organizations can execute focused, lasting improvements without costly trial-and-error.',
      ],
      id: [
        'Di sektor pertambangan, smelter, rafinasi sawit, pupuk, semen, dan pembangkitan, daya saing operasional semakin ditentukan oleh ketersediaan aset dan efisiensi energi per ton produk dibandingkan sekadar harga beli peralatan awal.',
        'VALNUSA (Values of Nusantara) dibangun di atas filosofi "Advancing Technology. Developing People. Building Nation."—membekali insinyur dan pimpinan pabrik dengan perangkat perhitungan teknik yang akurat serta kecerdasan terstruktur melalui PALAPA (mr-palapa.ai.studio).',
        'Dengan menghubungkan realita lapangan dan analisis komersial yang disiplin ("Think Big. Start Small. Build to Last."), perusahaan industri dapat menjalankan perbaikan bertahap yang berkelanjutan.',
      ],
    },
    keyTakeaways: {
      en: [
        'Total Cost of Ownership (TCO) outweighs initial equipment purchase price',
        'Empowering site engineers with cross-discipline diagnostic literacy',
        'Phased execution: Think Big. Start Small. Build to Last.',
      ],
      id: [
        'Total Cost of Ownership (TCO) lebih menentukan daripada harga beli awal',
        'Penguatan literasi diagnostik lintas disiplin bagi insinyur lapangan',
        'Eksekusi bertahap: Think Big. Start Small. Build to Last.',
      ],
    },
    serviceId: 'business-advisory',
    starterPrompt:
      'Outline a practical 90-day reliability and energy optimization roadmap for an industrial facility following Think Big, Start Small, Build to Last.',
  },
  {
    id: 'ins-scoping-case-framework',
    categoryId: 'research-case-studies',
    category: { en: 'Research & Case Studies', id: 'Riset & Studi Kasus' },
    readTime: '5 min read',
    publishedDate: 'Case Methodology Template',
    title: {
      en: 'Reference Case Framework: Hot Fluid Centrifugal Pump Seal & Suction Vibration Scoping',
      id: 'Kerangka Studi Kasus: Penanganan Kebocoran Seal & Vibrasi Hisap Pompa Fluida Panas',
    },
    summary: {
      en: 'An illustrative engineering investigation template showing how PALAPA (Mr. Palapa) separates verified symptoms, NPSHa calculations, and site verification steps.',
      id: 'Templat kajian teknik ilustratif yang menunjukkan bagaimana PALAPA (Mr. Palapa) memisahkan gejala terverifikasi, hitungan NPSHa, dan langkah verifikasi lapangan.',
    },
    body: {
      en: [
        'Note: This reference case framework illustrates VALNUSA engineering methodology and is not a claim of specific client site metrics without uploaded plant data.',
        'When a transfer pump moving hot process fluid (e.g., 85 °C) experiences recurring 6-week mechanical seal failure alongside high-frequency suction vibration, root-cause discipline begins by isolating verified symptoms from assumptions.',
        'Key engineering hypothesis: elevated fluid vapor pressure at 85 °C narrows Net Positive Suction Head Available (NPSHa = P_atm/rho*g + P_gauge + Z_suction - h_f - P_vapor/rho*g), raising risks of suction cavitation and seal-face vaporization.',
        'Before modifying piping or specifying upgraded seal flush plans (API Plan 11/21/23), engineers first record suction gauge pressure, actual flow vs. pump curve BEP, strainer differential pressure, and vibration FFT spectrum.',
      ],
      id: [
        'Catatan: Kerangka studi kasus ini mengilustrasikan metodologi rekayasa VALNUSA dan tidak mengklaim metrik fasilitas klien tertentu tanpa data lapangan aktual.',
        'Ketika pompa transfer fluida panas (misalnya 85 °C) mengalami kebocoran mechanical seal setiap 6 minggu disertai vibrasi frekuensi tinggi di area hisap, investigasi dimulai dengan memisahkan fakta terverifikasi dari asumsi.',
        'Hipotesis teknik utama: kenaikan tekanan uap fluida pada 85 °C mempersempit Net Positive Suction Head Available (NPSHa), sehingga memicu kavitasi hisap dan penguapan lapisan film pada bidang seal.',
        'Sebelum mengubah jalur pipa atau rencana pendingin seal (API Plan 11/21/23), tim teknik wajib mencatat tekanan hisap aktual, laju alir terhadap BEP pompa, beda tekanan strainer, dan spektrum vibrasi.',
      ],
    },
    keyTakeaways: {
      en: [
        'Hot fluid vapor pressure dramatically lowers available NPSHa margin',
        'Verify suction pressure, strainer dP, and flow vs. BEP before seal redesign',
        'Document baseline measurements inside VALNUSA Workspace Report Studio',
      ],
      id: [
        'Tekanan uap fluida panas secara drastis menurunkan margin NPSHa yang tersedia',
        'Verifikasi tekanan hisap, dP strainer, dan aliran terhadap BEP sebelum desain ulang seal',
        'Dokumentasikan hasil verifikasi lapangan di VALNUSA Workspace Report Studio',
      ],
    },
    serviceId: 'technical-assistant',
    starterPrompt:
      'Analyze an 85 C hot process centrifugal pump experiencing 6-week seal failure and suction vibration, and list the exact field measurements and NPSHa formula check needed.',
  },
];

/* Legacy alias exports kept cleanly compatible where referenced */
export const SOLUTIONS_CATALOG = SOLUTION_PILLARS;

export const INDUSTRY_SECTORS = INDUSTRY_DETAILS.map((item) => ({
  slug: item.slug,
  name: item.name.en,
  nameBilingual: item.name,
  verticalMatch: item.verticalMatch,
  focus: item.tagline,
}));

export const SITE_COPY: Record<
  SiteLanguage,
  {
    nav: {
      home: string;
      about: string;
      solutions: string;
      products: string;
      services: string;
      industries: string;
      projects: string;
      resourcesNav: string;
      technologies: string;
      insights: string;
      caseStudies: string;
      contact: string;
      contactPartnership: string;
      productsAndTech: string;
      knowledgeCenter: string;
      palapa: string;
      workspace: string;
      consultation: string;
      myConsultations: string;
      myReports: string;
      resources: string;
      calculators: string;
      internal: string;
      signIn: string;
      signOut: string;
    };
    hero: {
      primaryCtaSolutions: string;
      primaryCtaProducts: string;
      primaryCtaContact: string;
      primaryCtaServices: string;
      primaryCtaPalapa: string;
    };
    sections: {
      aboutTitle: string;
      aboutDesc: string;
      solutionsTitle: string;
      solutionsDesc: string;
      productsTitle: string;
      productsDesc: string;
      servicesTitle: string;
      servicesDesc: string;
      industriesTitle: string;
      industriesDesc: string;
      projectsTitle: string;
      projectsDesc: string;
      technologiesTitle: string;
      technologiesDesc: string;
      resourcesTitle: string;
      resourcesDesc: string;
      insightsTitle: string;
      insightsDesc: string;
      gatewayTitle: string;
      gatewayDesc: string;
      contactTitle: string;
      contactDesc: string;
      viewAll: string;
      exploreService: string;
      talkToPalapa: string;
      openWorkbench: string;
      openReports: string;
      openConsultations: string;
      openWorkspace: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      solutions: 'Solutions',
      products: 'Products',
      services: 'Services',
      industries: 'Industries',
      projects: 'Projects',
      resourcesNav: 'Resources',
      technologies: 'Technologies',
      insights: 'Insights',
      caseStudies: 'Case Studies',
      contact: 'Contact Us',
      contactPartnership: 'Contact Us',
      productsAndTech: 'Products',
      knowledgeCenter: 'Resources',
      palapa: 'PALAPA',
      workspace: 'Workspace',
      consultation: 'Open PALAPA',
      myConsultations: 'Consultation History',
      myReports: 'Reports & PDF Studio',
      resources: 'Engineering & ROI',
      calculators: 'Engineering Calculators',
      internal: 'Internal Support',
      signIn: 'Login',
      signOut: 'Sign Out',
    },
    hero: {
      primaryCtaSolutions: 'Explore Our Solutions',
      primaryCtaProducts: 'Discover Our Products',
      primaryCtaContact: 'Contact Our Team',
      primaryCtaServices: 'Explore Our Services',
      primaryCtaPalapa: 'Launch PALAPA',
    },
    sections: {
      aboutTitle: 'Values of Nusantara · Powered by Excellence.',
      aboutDesc:
        'VALNUSA delivers industrial maintenance and reliability solutions uniting engineering rigor, asset health diagnostics, IIoT condition monitoring, and industrial equipment into measurable plant performance.',
      solutionsTitle: 'Integrated Industrial Solutions',
      solutionsDesc:
        'Six core engineering, reliability, technology, digitalization, automation, and business advisory pillars built around real plant challenges.',
      productsTitle: 'Industrial Products & Engineered Systems',
      productsDesc:
        'Explore 9 equipment categories, 48 vendor-neutral product lines, and 18 modular skid systems with full mechanical and control interface specifications.',
      servicesTitle: 'Engineering & Reliability Services',
      servicesDesc:
        'Hands-on technical assistance, reliability audits, condition monitoring deployment, system engineering, and commercial feasibility support.',
      industriesTitle: 'Industries We Serve',
      industriesDesc:
        'Domain-grounded engineering and reliability intelligence tailored across eight strategic industrial sectors.',
      projectsTitle: 'Verified Project References & Execution Framework',
      projectsDesc:
        'Transparent project governance grounded in verified engineering deliverables—from diagnostic scoping to commissioning.',
      technologiesTitle: 'Industrial Technologies',
      technologiesDesc:
        'Vendor-neutral capabilities across Condition Monitoring, Predictive Analytics, IIoT Digitalization, and Smart Automation.',
      resourcesTitle: 'Resources & Knowledge Hub',
      resourcesDesc:
        'Structured access to Industrial Technologies, Technical Insights, and Engineering Case Methodologies.',
      insightsTitle: 'Technical Insights & Engineering Standards',
      insightsDesc:
        'Engineering guides, reliability methodology notes, technology briefings, and investment governance articles.',
      gatewayTitle: 'Meet PALAPA — AI Industrial Intelligence Platform',
      gatewayDesc:
        'VALNUSA flagship standalone AI platform (mr-palapa.ai.studio) featuring PALAPA Mobile App & Mr. Palapa — your intelligent agent for engineering, reliability, technology, automation, and business decisions.',
      contactTitle: 'Start an Engineering or Commercial Discussion',
      contactDesc:
        'Reach Valnusa Solutions for technical consultations, equipment RFQs, or industrial partnerships at valnusa.solutions@gmail.com.',
      viewAll: 'Explore All',
      exploreService: 'Explore Service',
      talkToPalapa: 'Consult Mr. Palapa',
      openWorkbench: 'Engineering & ROI Calculators',
      openReports: 'Reports & PDF Studio',
      openConsultations: 'Consultation History',
      openWorkspace: 'Open VALNUSA Workspace',
    },
  },
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang Kami',
      solutions: 'Solusi',
      products: 'Produk',
      services: 'Layanan',
      industries: 'Industri',
      projects: 'Proyek',
      resourcesNav: 'Sumber Daya',
      technologies: 'Teknologi',
      insights: 'Wawasan',
      caseStudies: 'Studi Kasus',
      contact: 'Kontak',
      contactPartnership: 'Kontak',
      productsAndTech: 'Produk',
      knowledgeCenter: 'Sumber Daya',
      palapa: 'PALAPA',
      workspace: 'Workspace',
      consultation: 'Buka PALAPA',
      myConsultations: 'Riwayat Konsultasi',
      myReports: 'Laporan & Studio PDF',
      resources: 'Kalkulator & ROI',
      calculators: 'Kalkulator Teknik',
      internal: 'Dukungan Internal',
      signIn: 'Masuk',
      signOut: 'Keluar',
    },
    hero: {
      primaryCtaSolutions: 'Jelajahi Solusi Kami',
      primaryCtaProducts: 'Temukan Produk Kami',
      primaryCtaContact: 'Hubungi Tim Kami',
      primaryCtaServices: 'Explore Our Services',
      primaryCtaPalapa: 'Buka PALAPA',
    },
    sections: {
      aboutTitle: 'Values of Nusantara · Powered by Excellence.',
      aboutDesc:
        'VALNUSA menghadirkan solusi pemeliharaan dan keandalan industri yang memadukan keahlian rekayasa, diagnostik kesehatan aset, pemantauan kondisi IIoT, serta peralatan industri untuk kinerja pabrik yang terukur.',
      solutionsTitle: 'Solusi Industri Terpadu',
      solutionsDesc:
        'Enam pilar solusi utama meliputi rekayasa, keandalan aset, teknologi industri, digitalisasi IIoT, otomasi kontrol, dan konsultasi bisnis.',
      productsTitle: 'Produk Industri & Paket Sistem Rekayasa',
      productsDesc:
        'Telusuri 9 kategori peralatan, 48 lini produk netral merek, serta 18 paket sistem skid lengkap dengan spesifikasi mekanikal dan antarmuka kontrol.',
      servicesTitle: 'Layanan Rekayasa & Keandalan Industri',
      servicesDesc:
        'Asistensi teknis lapangan, audit keandalan aset, implementasi condition monitoring, rekayasa sistem, serta kajian kelayakan teknis-komersial.',
      industriesTitle: 'Sektor Industri yang Dilayani',
      industriesDesc:
        'Kecerdasan teknis dan keandalan yang disesuaikan dengan karakteristik delapan sektor industri strategis.',
      projectsTitle: 'Referensi Proyek Terverifikasi & Kerangka Eksekusi',
      projectsDesc:
        'Tata kelola proyek transparan berbasis keluaran rekayasa terverifikasi—dari diagnosa awal hingga komisioning lapangan.',
      technologiesTitle: 'Teknologi Industri',
      technologiesDesc:
        'Kapabilitas netral mencakup Condition Monitoring, Analitik Prediktif, Digitalisasi IIoT, dan Otomasi Cerdas.',
      resourcesTitle: 'Pusat Sumber Daya & Pengetahuan',
      resourcesDesc:
        'Akses terstruktur menuju Teknologi Industri, Wawasan Teknis, dan Studi Kasus Metodologi Rekayasa.',
      insightsTitle: 'Wawasan Teknis & Standar Rekayasa',
      insightsDesc:
        'Panduan rekayasa, metodologi keandalan aset, ulasan tren teknologi, serta tata kelola evaluasi investasi.',
      gatewayTitle: 'Kenali PALAPA — Platform Kecerdasan Industri AI',
      gatewayDesc:
        'Platform AI unggulan terpisah dari VALNUSA (mr-palapa.ai.studio) dengan PALAPA Mobile App & agen Mr. Palapa untuk keputusan teknik, keandalan, teknologi, otomasi, dan bisnis.',
      contactTitle: 'Mulai Diskusi Teknis atau Penawaran (RFQ)',
      contactDesc:
        'Hubungi Valnusa Solutions untuk konsultasi rekayasa, permintaan RFQ peralatan, atau kemitraan industri di valnusa.solutions@gmail.com.',
      viewAll: 'Lihat Semua',
      exploreService: 'Detail Layanan',
      talkToPalapa: 'Tanya Mr. Palapa',
      openWorkbench: 'Kalkulator Teknik & ROI',
      openReports: 'Laporan & Studio PDF',
      openConsultations: 'Riwayat Konsultasi',
      openWorkspace: 'Buka VALNUSA Workspace',
    },
  },
};
