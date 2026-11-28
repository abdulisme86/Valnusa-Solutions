import type { ServiceModuleId, SiteLanguage } from '../types/vtba';

export interface BilingualText {
  en: string;
  id: string;
}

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
      en: 'AI-powered engineering assistance, technical consultation, cross-discipline troubleshooting, engineering calculations, and technical document analysis across rotating machinery, flow control, electrical, instrumentation, and process systems.',
      id: 'Asistensi rekayasa berbasis AI, konsultasi teknis lintas disiplin, troubleshooting peralatan dan proses, perhitungan teknik, serta analisis dokumen dan foto teknik secara terstruktur.',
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
        'Identify exact field measurements (pressure, flow, temperature, vibration spectrum, MCSA) required before invasive teardown',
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
        'Centrifugal pump hydraulic & energy calculation workbench',
        'Cross-discipline engineering standards reference framework (API, ASME, ISO, IEC, ISA)',
      ],
      id: [
        'Inspeksi multimodal datasheet, P&ID, dan foto peralatan industri',
        'Kalkulator hidraulik dan konsumsi energi pompa sentrifugal',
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
      en: 'Supports generation of formal Engineering Troubleshooting and Technical Advisory PDF Reports directly from consultation threads.',
      id: 'Mendukung pembuatan Laporan PDF Engineering Troubleshooting dan Technical Advisory langsung dari riwayat konsultasi.',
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

export interface SolutionItem {
  id: string;
  category: BilingualText;
  title: BilingualText;
  challenge: BilingualText;
  approach: BilingualText;
  targetService: ServiceModuleId;
}

export const SOLUTIONS_CATALOG: SolutionItem[] = [
  {
    id: 'sol-rotating',
    category: { en: 'Mechanical & Reliability', id: 'Mekanikal & Keandalan' },
    title: {
      en: 'Rotating Equipment Reliability & Bad-Actor Recovery',
      id: 'Pemulihan Keandalan Rotating Equipment & Penanganan Bad-Actor',
    },
    challenge: {
      en: 'Recurring bearing distress, mechanical seal leakage, shaft misalignment, or cavitation across critical plant assets.',
      id: 'Kerusakan bearing berulang, kebocoran mechanical seal, misalignment, atau kavitasi pada aset kritis pabrik.',
    },
    approach: {
      en: 'Combine structured RCA, hydraulic/operating-point verification, and targeted condition monitoring gates prior to overhaul.',
      id: 'Menggabungkan RCA terstruktur, verifikasi titik operasi hidraulik/mekanikal, dan pemantauan kondisi sebelum overhaul.',
    },
    targetService: 'maintenance-reliability',
  },
  {
    id: 'sol-energy',
    category: { en: 'Process & Energy', id: 'Proses & Efisiensi Energi' },
    title: {
      en: 'Pumping, Utility & VFD Energy Optimization',
      id: 'Optimasi Energi Pompa, Utilitas & Penerapan VFD',
    },
    challenge: {
      en: 'Excessive electricity spend from throttled discharge valves, oversized motors, or unbalanced parallel utility headers.',
      id: 'Konsumsi listrik berlebih akibat valve throttling, kapasitas motor berlebih, atau jaringan utilitas paralel yang tidak seimbang.',
    },
    approach: {
      en: 'Model hydraulic vs. electrical power draw, compare VFD/trim options, and validate payback and TCO prior to CAPEX.',
      id: 'Memodelkan daya hidraulik vs. daya listrik, membandingkan opsi VFD/trim, dan memvalidasi payback serta TCO sebelum investasi.',
    },
    targetService: 'engineering-solutions',
  },
  {
    id: 'sol-iiot',
    category: { en: 'IIoT & Digitalization', id: 'IIoT & Digitalisasi' },
    title: {
      en: 'Brownfield IIoT Condition Monitoring Integration',
      id: 'Integrasi Pemantauan Kondisi IIoT untuk Pabrik Eksisting',
    },
    challenge: {
      en: 'Blind spots between manual inspection routes and unexpected equipment trips in remote or hazardous plant zones.',
      id: 'Celah pemantauan di antara inspeksi manual berkala yang berisiko memicu trip mendadak pada area operasi kritis.',
    },
    approach: {
      en: 'Evaluate sensor placement, communication protocol resilience, OT/IT boundaries, and phased pilot economics.',
      id: 'Mengevaluasi penempatan sensor, keandalan protokol komunikasi, pemisahan jaringan OT/IT, serta keekonomian pilot bertahap.',
    },
    targetService: 'iiot-digitalization',
  },
  {
    id: 'sol-investment',
    category: { en: 'Commercial & Strategy', id: 'Komersial & Strategi' },
    title: {
      en: 'Industrial Technology CAPEX & Feasibility Governance',
      id: 'Tata Kelola Studi Kelayakan & Investasi Teknologi Industri',
    },
    challenge: {
      en: 'Technology proposals lacking transparent ROI methodology, sensitivity testing, or operational validation criteria.',
      id: 'Proposal teknologi yang belum memiliki metodologi ROI transparan, uji sensitivitas, dan kriteria validasi operasional.',
    },
    approach: {
      en: 'Structure transparent cash-savings vs. downtime-avoidance models with board-ready PDF feasibility deliverables.',
      id: 'Menyusun pemodelan penghematan kas vs. mitigasi downtime secara transparan dalam format laporan PDF kelayakan investasi.',
    },
    targetService: 'business-advisory',
  },
];

export interface ProductItem {
  id: string;
  category: BilingualText;
  name: BilingualText;
  description: BilingualText;
  keyParametersToSpecify: { en: string[]; id: string[] };
  applications: BilingualText;
  relatedService: ServiceModuleId;
}

export const PRODUCTS_CATALOG: ProductItem[] = [
  {
    id: 'prod-vtba',
    category: { en: 'AI Advisory Platform', id: 'Platform Konsultasi AI' },
    name: {
      en: 'VALNUSA Technical Business Advisor (VTBA)',
      id: 'VALNUSA Technical Business Advisor (VTBA)',
    },
    description: {
      en: 'Unified AI advisory engine combining engineering troubleshooting, reliability diagnostics, IIoT evaluation, and financial feasibility in one workspace.',
      id: 'Mesin kecerdasan terpadu yang menggabungkan analisis teknik, keandalan aset, evaluasi IIoT, dan kelayakan bisnis dalam satu ruang kerja.',
    },
    keyParametersToSpecify: {
      en: [
        'Active operating symptoms, nameplate/process ranges, or PDF/image documentation',
        'Financial baseline inputs (CAPEX, OPEX, downtime hours, discount rate)',
        'Target industry vertical and report format (Standard or WhatsApp summary)',
      ],
      id: [
        'Gejala operasi aktual, data nameplate/proses, atau lampiran PDF/foto peralatan',
        'Parameter finansial dasar (CAPEX, OPEX, jam downtime, tingkat diskonto)',
        'Sektor industri terkait serta format laporan (Standar PDF atau ringkasan WhatsApp)',
      ],
    },
    applications: {
      en: 'Plant engineering support, maintenance planning, pre-feasibility reviews, and executive advisory.',
      id: 'Dukungan engineering pabrik, perencanaan pemeliharaan, kajian pra-kelayakan, dan peninjauan manajemen.',
    },
    relatedService: 'technical-assistant',
  },
  {
    id: 'prod-report-studio',
    category: { en: 'Document Intelligence', id: 'Sistem Pelaporan Teknis' },
    name: {
      en: 'VALNUSA Formal Engineering & Feasibility Report Studio',
      id: 'Studio Laporan Teknik & Kelayakan VALNUSA',
    },
    description: {
      en: 'Structured report pipeline converting advisory sessions and calculations into branded multi-page PDF deliverables with explicit verification disclaimers.',
      id: 'Alur penyusunan dokumen yang mengubah sesi konsultasi dan perhitungan menjadi laporan PDF beridentitas VALNUSA lengkap dengan catatan verifikasi.',
    },
    keyParametersToSpecify: {
      en: [
        'Report classification (8 supported technical, reliability, and investment report types)',
        'Document metadata (client facility, report number, version, review status)',
        'Verified recipient email for SMTP PDF dispatch (when configured)',
      ],
      id: [
        'Klasifikasi laporan (8 jenis laporan teknik, keandalan, dan kelayakan investasi)',
        'Metadata dokumen (nama fasilitas klien, nomor laporan, versi, status tinjauan)',
        'Alamat email penerima terverifikasi untuk pengiriman PDF melalui SMTP',
      ],
    },
    applications: {
      en: 'Troubleshooting handovers, reliability audits, CAPEX approval briefs, and management reporting.',
      id: 'Serah terima analisis gangguan, audit keandalan aset, ringkasan persetujuan CAPEX, dan pelaporan manajemen.',
    },
    relatedService: 'business-advisory',
  },
  {
    id: 'prod-calc-suite',
    category: { en: 'Engineering Software Tools', id: 'Perangkat Hitung Rekayasa' },
    name: {
      en: 'Pump Hydraulics & CAPEX/ROI/TCO Workbench',
      id: 'Workbench Hidraulik Pompa & Kalkulator CAPEX/ROI/TCO',
    },
    description: {
      en: 'Interactive engineering and financial calculator suite that feeds verified formulas and cumulative cash-flow curves directly into AI advisory.',
      id: 'Perangkat hitung teknik dan finansial interaktif yang mengirimkan formula terverifikasi dan kurva arus kas langsung ke konsultan AI.',
    },
    keyParametersToSpecify: {
      en: [
        'Flow rate (m3/h), total head (m), specific gravity, pump & motor efficiencies (%)',
        'Operating hours/year and industrial electricity tariff',
        'Initial CAPEX, baseline OPEX, project horizon (years), and WACC (%)',
      ],
      id: [
        'Debit aliran (m3/jam), total head (m), berat jenis fluida, efisiensi pompa & motor (%)',
        'Jam operasi per tahun dan tarif listrik industri',
        'CAPEX awal, OPEX dasar, horizon proyek (tahun), dan tingkat diskonto WACC (%)',
      ],
    },
    applications: {
      en: 'Energy-efficiency retrofit screening, pump sizing verification, and multi-year investment comparisons.',
      id: 'Skrining retrofit efisiensi energi, verifikasi titik kerja pompa, dan perbandingan investasi multi-tahun.',
    },
    relatedService: 'engineering-solutions',
  },
  {
    id: 'prod-iiot-arch',
    category: { en: 'Technology Evaluation Framework', id: 'Kerangka Evaluasi Teknologi' },
    name: {
      en: 'Industrial Condition Monitoring & IIoT Architecture Advisory',
      id: 'Panduan Arsitektur Condition Monitoring & IIoT Industri',
    },
    description: {
      en: 'Neutral specification & integration readiness assessment covering sensor selection, edge telemetry, and plant historian connectivity without vendor lock-in.',
      id: 'Evaluasi netral spesifikasi dan kesiapan integrasi sensor kondisi, telemetri edge, dan konektivitas historian tanpa ketergantungan pada satu vendor.',
    },
    keyParametersToSpecify: {
      en: [
        'Equipment criticality, shaft RPM, operating temperature, and hazardous area classification',
        'Existing PLC/DCS/SCADA protocols and plant network segmentation constraints',
        'Target fault coverage (bearing wear, unbalance, misalignment, cavitation, thermal drift)',
      ],
      id: [
        'Kekritisan aset, putaran poros (RPM), temperatur kerja, serta klasifikasi area berbahaya',
        'Protokol PLC/DCS/SCADA eksisting dan batasan segmentasi jaringan pabrik',
        'Target deteksi gangguan (keausan bearing, unbalance, misalignment, kavitasi, atau anomali termal)',
      ],
    },
    applications: {
      en: 'Pre-procurement technology validation and pilot monitoring deployment planning.',
      id: 'Validasi teknologi sebelum pengadaan dan perencanaan implementasi pilot monitoring.',
    },
    relatedService: 'iiot-digitalization',
  },
];

export interface IndustrySectorItem {
  name: string;
  verticalMatch: string;
  focus: BilingualText;
}

export const INDUSTRY_SECTORS: IndustrySectorItem[] = [
  {
    name: 'Mining, Mineral Processing & Smelting',
    verticalMatch: 'Mining & Mineral Processing',
    focus: {
      en: 'Slurry handling, crushers, grinding mills, high-wear rotating equipment, and remote IIoT reliability.',
      id: 'Penanganan slurry, crusher, grinding mill, keausan rotating equipment tinggi, dan keandalan IIoT.',
    },
  },
  {
    name: 'Oil & Gas',
    verticalMatch: 'Oil & Gas',
    focus: {
      en: 'Process compression, rotating asset integrity, flow control, safety interlocks, and turnaround planning.',
      id: 'Kompresi proses, integritas aset berputar, kontrol aliran fluida, sistem proteksi, dan perencanaan turnaround.',
    },
  },
  {
    name: 'Power Generation & Energy',
    verticalMatch: 'Power Generation & Energy',
    focus: {
      en: 'Turbine-generator auxiliaries, boiler feed systems, cooling water efficiency, and predictive condition monitoring.',
      id: 'Peralatan bantu turbin-generator, sistem boiler feed, efisiensi cooling water, dan pemantauan prediktif.',
    },
  },
  {
    name: 'Cement',
    verticalMatch: 'Cement',
    focus: {
      en: 'Kiln drives, ID/FD fans, vertical roller mills, gearbox health, and high-dust reliability strategies.',
      id: 'Penggerak kiln, fan ID/FD, vertical roller mill, keandalan gearbox, dan pemeliharaan di lingkungan berdebu tinggi.',
    },
  },
  {
    name: 'Fertilizer',
    verticalMatch: 'Fertilizer',
    focus: {
      en: 'High-pressure ammonia/urea synthesis loops, steam utilities, corrosion-aware piping, and energy retrofits.',
      id: 'Sistem proses bertekanan tinggi, utilitas uap, ketahanan korosi perpipaan, dan proyek efisiensi energi.',
    },
  },
  {
    name: 'Chemical, Petrochemical & Oleochemical',
    verticalMatch: 'Chemical & Petrochemical',
    focus: {
      en: 'Seal integrity, heat-transfer optimization, PID/control valve tuning, and process safety boundaries.',
      id: 'Integritas mechanical seal, optimasi perpindahan panas, tuning control valve, dan batasan keselamatan proses.',
    },
  },
  {
    name: 'Palm Oil Processing',
    verticalMatch: 'Palm Oil Processing',
    focus: {
      en: 'High-viscosity transfer pumps, sterilizer/steam balance, centrifuge & boiler reliability, and effluent treatment.',
      id: 'Pompa transfer viskositas tinggi, keseimbangan uap sterilizer, keandalan boiler & sentrifus, serta pengolahan limbah.',
    },
  },
  {
    name: 'Water & Wastewater Treatment',
    verticalMatch: 'Water & Wastewater Treatment',
    focus: {
      en: 'Intake/booster pumping stations, blower aeration energy optimization, dosing control, and hydraulic balancing.',
      id: 'Stasiun pompa intake/booster, efisiensi energi blower aerasi, kontrol dosing kimia, dan keseimbangan hidraulik.',
    },
  },
  {
    name: 'General Manufacturing',
    verticalMatch: 'General Manufacturing',
    focus: {
      en: 'Production line uptime, compressed air & chilled water efficiency, PLC automation, and PM optimization.',
      id: 'Ketersediaan lini produksi, efisiensi udara tekan & air pendingin, otomasi PLC, dan optimasi PM.',
    },
  },
  {
    name: 'Industrial Utilities',
    verticalMatch: 'General Manufacturing',
    focus: {
      en: 'Centralized steam, HVAC/chiller plants, water distribution, and electrical power quality reliability.',
      id: 'Sistem utilitas uap terpusat, chiller pabrik, distribusi air industri, dan keandalan kualitas daya listrik.',
    },
  },
];

export interface TechnologyItem {
  title: BilingualText;
  summary: BilingualText;
  capabilities: { en: string[]; id: string[] };
  serviceLink: ServiceModuleId;
}

export const TECHNOLOGIES_CATALOG: TechnologyItem[] = [
  {
    title: { en: 'Artificial Intelligence Advisory', id: 'Kecerdasan Buatan (AI) Industri' },
    summary: {
      en: 'Unified domain-aware AI engine grounded in engineering physics, reliability frameworks, and financial accountability.',
      id: 'Mesin AI terpadu lintas disiplin yang berlandaskan prinsip fisika rekayasa, keandalan aset, dan akuntabilitas finansial.',
    },
    capabilities: {
      en: ['Cross-discipline symptom routing', 'Multimodal datasheet & photo reading', 'Structured PDF report synthesis'],
      id: ['Pengenalan domain teknis otomatis', 'Pembacaan datasheet & foto peralatan', 'Penyusunan laporan PDF terstruktur'],
    },
    serviceLink: 'technical-assistant',
  },
  {
    title: { en: 'Industrial Internet of Things (IIoT)', id: 'Industrial Internet of Things (IIoT)' },
    summary: {
      en: 'Connected field sensing and edge-to-cloud telemetry architectures evaluated strictly on failure-mode coverage.',
      id: 'Arsitektur sensor lapangan dan telemetri edge-to-cloud yang dievaluasi berdasarkan cakupan mode kegagalan aset.',
    },
    capabilities: {
      en: ['Wireless vs. wired sensor tradeoffs', 'Gateway & OT/IT segmentation', 'Phased pilot validation metrics'],
      id: ['Evaluasi sensor nirkabel vs. kabel', 'Segmentasi gateway & jaringan OT/IT', 'Metrik validasi pilot bertahap'],
    },
    serviceLink: 'iiot-digitalization',
  },
  {
    title: { en: 'Predictive Analytics & Smart Monitoring', id: 'Analitik Prediktif & Smart Monitoring' },
    summary: {
      en: 'Distinguishing raw sensor measurements from FFT spectrum interpretation, process correlation, and confirmed diagnosis.',
      id: 'Membedakan pembacaan sensor langsung dari interpretasi spektrum FFT, korelasi proses, dan diagnosis terkonfirmasi.',
    },
    capabilities: {
      en: ['Vibration, thermal & oil trend framing', 'Condition-based trigger thresholds', 'Avoidance of false-positive claims'],
      id: ['Kerangka tren vibrasi, termal & pelumas', 'Ambang batas pemicu berbasis kondisi', 'Pencegahan klaim diagnosis sepihak'],
    },
    serviceLink: 'maintenance-reliability',
  },
  {
    title: { en: 'Automation, Control & Data Integration', id: 'Otomasi, Kontrol & Integrasi Data' },
    summary: {
      en: 'Practical alignment of field instruments, control valves, VFDs, and PLC/SCADA/historian data flows.',
      id: 'Penyelarasan instrumen lapangan, control valve, VFD, dan aliran data PLC/SCADA maupun historian pabrik.',
    },
    capabilities: {
      en: ['Loop stability & valve sizing checks', 'Historian data readiness', 'VFD vs. throttling control analysis'],
      id: ['Pemeriksaan stabilitas loop & sizing valve', 'Kesiapan integrasi data historian', 'Analisis kontrol VFD vs. throttling'],
    },
    serviceLink: 'engineering-solutions',
  },
  {
    title: { en: 'Digital Engineering & TCO Modeling', id: 'Digital Engineering & Pemodelan TCO' },
    summary: {
      en: 'Deterministic hydraulic and financial calculators paired with AI sensitivity analysis for investment governance.',
      id: 'Kalkulator deterministik hidraulik dan finansial yang terhubung ke analisis sensitivitas AI untuk tata kelola investasi.',
    },
    capabilities: {
      en: ['Hydraulic & electrical kW verification', 'NPV, IRR, Payback & TCO curves', 'Evidence-to-assumption separation'],
      id: ['Verifikasi daya hidraulik & listrik', 'Kurva NPV, IRR, Payback & TCO', 'Pemisahan bukti fakta vs. asumsi'],
    },
    serviceLink: 'business-advisory',
  },
];

export interface InsightArticle {
  id: string;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  keyTakeaways: { en: string[]; id: string[] };
  serviceId: ServiceModuleId;
  starterPrompt: string;
}

export const INSIGHTS_ARTICLES: InsightArticle[] = [
  {
    id: 'ins-rca',
    category: { en: 'Engineering Methodology', id: 'Metodologi Rekayasa' },
    title: {
      en: 'Separating Direct Measurements from Root-Cause Hypotheses in Rotating Equipment Diagnostics',
      id: 'Memisahkan Pengukuran Langsung dan Hipotesis Akar Masalah pada Diagnostik Rotating Equipment',
    },
    summary: {
      en: 'Why elevated bearing housing vibration or temperature alone cannot confirm a single fault without RPM, process load, and inspection verification.',
      id: 'Mengapa peningkatan vibrasi atau temperatur bearing saja belum cukup menetapkan satu akar masalah tanpa konteks RPM, beban proses, dan verifikasi lapangan.',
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
    id: 'ins-roi',
    category: { en: 'Commercial Governance', id: 'Tata Kelola Komersial' },
    title: {
      en: 'Avoiding Double Counting in Condition Monitoring & Reliability ROI Models',
      id: 'Menghindari Penghitungan Ganda dalam Model ROI Condition Monitoring & Keandalan',
    },
    summary: {
      en: 'How to distinguish cash maintenance savings from avoided production loss when evaluating industrial monitoring investments.',
      id: 'Cara memisahkan penghematan biaya pemeliharaan tunai dari nilai potensi produksi yang terselamatkan saat mengevaluasi investasi teknologi.',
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
    id: 'ins-iiot',
    category: { en: 'IIoT & Automation', id: 'IIoT & Otomasi' },
    title: {
      en: 'Designing Phased Brownfield IIoT Pilots Without Disrupting Plant Control Networks',
      id: 'Merancang Pilot IIoT pada Pabrik Eksisting Tanpa Mengganggu Jaringan Kontrol',
    },
    summary: {
      en: 'Practical decision gates for matching sensor specifications, wireless/wired gateways, and OT/IT boundaries to plant realities.',
      id: 'Tahapan pengambilan keputusan untuk menyelaraskan spesifikasi sensor, gateway, dan batasan jaringan OT/IT dengan kondisi pabrik.',
    },
    keyTakeaways: {
      en: [
        'Selecting critical bottleneck assets for Phase 1 pilot validation',
        'Checking environmental IP/Ex ratings and sampling frequency adequacy',
        'Integrating alerts into existing CMMS maintenance workflows',
      ],
      id: [
        'Memilih aset bottleneck kritis untuk validasi pilot Tahap 1',
        'Memeriksa rating lingkungan IP/Ex dan kecukupan frekuensi sampling sensor',
        'Menghubungkan notifikasi kondisi langsung ke alur kerja pemeliharaan',
      ],
    },
    serviceId: 'iiot-digitalization',
    starterPrompt:
      'Outline technical and operational readiness gates for a Phase 1 IIoT condition monitoring pilot on critical plant assets.',
  },
];

export const SITE_COPY: Record<
  SiteLanguage,
  {
    nav: {
      home: string;
      about: string;
      services: string;
      solutions: string;
      products: string;
      industries: string;
      technologies: string;
      insights: string;
      contact: string;
      consultation: string;
      myConsultations: string;
      myReports: string;
      resources: string;
      internal: string;
      signIn: string;
      signOut: string;
    };
    hero: {
      primaryCtaServices: string;
      primaryCtaConsult: string;
    };
    sections: {
      aboutTitle: string;
      aboutDesc: string;
      solutionsTitle: string;
      solutionsDesc: string;
      productsTitle: string;
      productsDesc: string;
      industriesTitle: string;
      industriesDesc: string;
      technologiesTitle: string;
      technologiesDesc: string;
      insightsTitle: string;
      insightsDesc: string;
      gatewayTitle: string;
      gatewayDesc: string;
      contactTitle: string;
      contactDesc: string;
      viewAll: string;
      exploreService: string;
      talkToAgent: string;
      openWorkbench: string;
      openReports: string;
      openConsultations: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Our Services',
      solutions: 'Solutions',
      products: 'Products',
      industries: 'Industries',
      technologies: 'Technologies',
      insights: 'Projects & Insights',
      contact: 'Contact Us',
      consultation: 'Talk to AI Agent',
      myConsultations: 'My Consultations',
      myReports: 'My Reports',
      resources: 'Engineering & ROI',
      internal: 'Internal Support',
      signIn: 'Sign In',
      signOut: 'Sign Out',
    },
    hero: {
      primaryCtaServices: 'Our Services',
      primaryCtaConsult: 'Talk to AI Agent',
    },
    sections: {
      aboutTitle: 'About VALNUSA',
      aboutDesc:
        'An integrated Industrial Technology & Engineering Solutions platform uniting engineering rigor, technology assessment, asset reliability, and commercial advisory.',
      solutionsTitle: 'Integrated Industrial Solutions',
      solutionsDesc:
        'Practical engineering and technology frameworks organized around operational plant challenges.',
      productsTitle: 'Platform & Advisory Portfolio',
      productsDesc:
        'Structured advisory tools, engineering workbenches, and formal reporting capabilities.',
      industriesTitle: 'Industries Served',
      industriesDesc:
        'Tailored technical and commercial reasoning across heavy, process, energy, and manufacturing sectors.',
      technologiesTitle: 'Core Technologies & Capabilities',
      technologiesDesc:
        'Objective evaluation and integration across AI, IIoT, predictive analytics, automation, and digital engineering.',
      insightsTitle: 'Projects & Technical Insights',
      insightsDesc:
        'Engineering methodologies, diagnostic standards, and ROI governance principles.',
      gatewayTitle: 'VALNUSA Intelligence · Consultation Gateway',
      gatewayDesc:
        'Consult directly with the unified VALNUSA AI Agent—upload equipment photos, datasheets, or operational problems without pre-selecting a narrow category.',
      contactTitle: 'Contact VALNUSA',
      contactDesc:
        'Reach VALNUSA Solutions directly by email, prepare a structured WhatsApp consultation summary, or start an AI consultation.',
      viewAll: 'View Section',
      exploreService: 'Explore Service',
      talkToAgent: 'Talk to AI Agent',
      openWorkbench: 'Engineering & ROI Calculators',
      openReports: 'My Reports (PDF Studio)',
      openConsultations: 'My Consultations',
    },
  },
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang Kami',
      services: 'Layanan Kami',
      solutions: 'Solusi',
      products: 'Produk',
      industries: 'Industri',
      technologies: 'Teknologi',
      insights: 'Proyek & Wawasan',
      contact: 'Hubungi Kami',
      consultation: 'Talk to AI Agent',
      myConsultations: 'Konsultasi Saya',
      myReports: 'Laporan Saya',
      resources: 'Kalkulator & ROI',
      internal: 'Dukungan Internal',
      signIn: 'Masuk',
      signOut: 'Keluar',
    },
    hero: {
      primaryCtaServices: 'Our Services',
      primaryCtaConsult: 'Talk to AI Agent',
    },
    sections: {
      aboutTitle: 'Tentang VALNUSA',
      aboutDesc:
        'Platform Industrial Technology & Engineering Solutions terpadu yang menggabungkan ketelitian rekayasa, evaluasi teknologi, keandalan aset, dan konsultasi bisnis.',
      solutionsTitle: 'Solusi Industri Terpadu',
      solutionsDesc:
        'Kerangka rekayasa dan teknologi praktis yang disusun berdasarkan tantangan nyata operasional pabrik.',
      productsTitle: 'Portofolio Platform & Solusi Digital',
      productsDesc:
        'Perangkat konsultasi terstruktur, kalkulator rekayasa, dan sistem pelaporan PDF formal.',
      industriesTitle: 'Sektor Industri yang Dilayani',
      industriesDesc:
        'Analisis teknis dan komersial yang disesuaikan dengan karakteristik industri berat, proses, energi, dan manufaktur.',
      technologiesTitle: 'Kapabilitas & Teknologi Inti',
      technologiesDesc:
        'Evaluasi objektif dan integrasi AI industri, IIoT, analitik prediktif, otomasi kontrol, serta digital engineering.',
      insightsTitle: 'Referensi Metodologi & Wawasan Teknis',
      insightsDesc:
        'Panduan rekayasa, disiplin diagnostik peralatan, serta tata kelola evaluasi investasi industri.',
      gatewayTitle: 'VALNUSA Intelligence · Gerbang Konsultasi AI',
      gatewayDesc:
        'Konsultasi langsung dengan AI Agent VALNUSA terpadu—unggah foto peralatan, datasheet PDF, atau uraikan kendala pabrik tanpa harus memilih kategori terlebih dahulu.',
      contactTitle: 'Hubungi VALNUSA',
      contactDesc:
        'Kirim pertanyaan langsung ke Valnusa Solutions via email, siapkan ringkasan konsultasi WhatsApp, atau mulai sesi konsultasi AI.',
      viewAll: 'Buka Halaman',
      exploreService: 'Explore Service',
      talkToAgent: 'Talk to AI Agent',
      openWorkbench: 'Kalkulator Teknik & ROI',
      openReports: 'Laporan Saya (Studio PDF)',
      openConsultations: 'Riwayat Konsultasi',
    },
  },
};
