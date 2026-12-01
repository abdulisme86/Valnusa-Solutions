import type { AssessmentType, ServiceModuleId } from '../types/vtba';

export interface BilingualText {
  en: string;
  id: string;
}

export interface BilingualList {
  en: string[];
  id: string[];
}

export type IndividualCategoryId =
  | 'pumps'
  | 'compressors'
  | 'heat-exchangers'
  | 'industrial-valves'
  | 'control-valves'
  | 'pressure-safety'
  | 'process-instrumentation'
  | 'condition-monitoring'
  | 'filtration-auxiliaries';

export type SystemCategoryId =
  | 'skid-packages'
  | 'fluid-handling'
  | 'process-thermal'
  | 'automation-control';

export type SkidLayerId = 1 | 2 | 3 | 4;

export type TechnicalParamTag =
  | 'rotating'
  | 'high-pressure'
  | 'thermal-duty'
  | 'safety-sil'
  | 'modulating-control'
  | 'smart-iiot'
  | 'filtration-conditioning';

export type SchematicKind =
  | 'pump'
  | 'compressor'
  | 'thermal'
  | 'valve'
  | 'control-valve'
  | 'psv'
  | 'instrument'
  | 'sensor-iiot'
  | 'filtration'
  | 'skid';

export interface IndividualCategoryMeta {
  id: IndividualCategoryId;
  order: number;
  name: BilingualText;
  summary: BilingualText;
  skidLayer: SkidLayerId;
  imageSrc: string;
  schematic: SchematicKind;
  calculatorType?: AssessmentType;
}

export interface IndividualProduct {
  id: string;
  categoryId: IndividualCategoryId;
  skidLayer: SkidLayerId;
  name: BilingualText;
  overview: BilingualText;
  operatingPrinciple: BilingualText;
  applications: BilingualList;
  technicalSpecs: {
    label: BilingualText;
    value: BilingualText;
  }[];
  configurations: BilingualList;
  materials: BilingualList;
  standards: string;
  manufacturerInfo: BilingualText;
  availabilityNote: BilingualText;
  datasheetNote: BilingualText;
  mechanicalInterface: BilingualText;
  controlInterface: BilingualText;
  parameterTags: TechnicalParamTag[];
  relatedProductIds: string[];
  relatedSolutionIds: string[];
  relatedService: ServiceModuleId;
  calculatorType?: AssessmentType;
  imageSrc: string;
  schematic: SchematicKind;
}

export interface SystemCategoryMeta {
  id: SystemCategoryId;
  order: number;
  name: BilingualText;
  summary: BilingualText;
  imageSrc: string;
}

export interface SystemSolution {
  id: string;
  categoryId: SystemCategoryId;
  isSkidPackage: boolean;
  name: BilingualText;
  overview: BilingualText;
  functionalDescription: BilingualText;
  applications: BilingualList;
  systemArchitecture: BilingualText;
  mainEquipment: BilingualList;
  mechanicalInterfaces: BilingualText;
  instrumentationInterfaces: BilingualText;
  digitalIntegration: BilingualText;
  sizingConsiderations: BilingualList;
  standards: string;
  typicalConfiguration: BilingualText;
  deliverables: BilingualList;
  relatedProductIds: string[];
  relatedService: ServiceModuleId;
  calculatorType?: AssessmentType;
  imageSrc: string;
  schematic: SchematicKind;
}

export interface SkidLayerMeta {
  id: SkidLayerId;
  code: string;
  title: BilingualText;
  description: BilingualText;
  categoryIds: IndividualCategoryId[];
}

export interface SkidReferenceBlueprint {
  id: string;
  solutionId: string;
  name: BilingualText;
  summary: BilingualText;
  keyStandards: string;
  controlArchitecture: BilingualText;
  includedProductIds: string[];
}

export const SKID_ENGINEERING_LAYERS: SkidLayerMeta[] = [
  {
    id: 1,
    code: 'Layer 01',
    title: {
      en: 'Fluid Handling & Rotating Equipment',
      id: 'Penanganan Fluida & Peralatan Berputar',
    },
    description: {
      en: 'Primary motive equipment establishing system flow, differential head, compression, and dosing accuracy.',
      id: 'Peralatan penggerak utama yang menentukan debit aliran, head diferensial, kompresi, dan akurasi dosing.',
    },
    categoryIds: ['pumps', 'compressors'],
  },
  {
    id: 2,
    code: 'Layer 02',
    title: {
      en: 'Thermal Management & Process Conditioning',
      id: 'Manajemen Termal & Pengondisian Proses',
    },
    description: {
      en: 'Heat exchangers, industrial filters, strainers, separators, and lubrication conditioning protecting downstream assets.',
      id: 'Heat exchanger, filter industri, strainer, separator, dan sistem pelumasan yang menjaga kualitas fluida proses.',
    },
    categoryIds: ['heat-exchangers', 'filtration-auxiliaries'],
  },
  {
    id: 3,
    code: 'Layer 03',
    title: {
      en: 'Isolation, Control & Pressure Protection',
      id: 'Isolasi, Kontrol Aliran & Proteksi Tekanan',
    },
    description: {
      en: 'Manual and ESD shutdown valves, modulating control valves with positioners, and PSV/PRV overpressure safeguards.',
      id: 'Katup isolasi dan ESD, control valve modulasi berpositioner, serta PSV/PRV dan rupture disc pengaman tekanan.',
    },
    categoryIds: ['industrial-valves', 'control-valves', 'pressure-safety'],
  },
  {
    id: 4,
    code: 'Layer 04',
    title: {
      en: 'Instrumentation, Monitoring & Digital Integration',
      id: 'Instrumentasi, Pemantauan Kondisi & Integrasi Digital',
    },
    description: {
      en: 'Process field transmitters (P, T, F, L, Analytical), vibration/condition sensors, and smart IIoT edge telemetry.',
      id: 'Transmitter proses lapangan (P, T, F, L, Analitik), sensor vibrasi/kondisi, dan telemetri digital IIoT.',
    },
    categoryIds: ['process-instrumentation', 'condition-monitoring'],
  },
];

export const INDIVIDUAL_CATEGORIES: IndividualCategoryMeta[] = [
  {
    id: 'pumps',
    order: 1,
    name: { en: 'Pumps', id: 'Pompa Industri' },
    summary: {
      en: 'Centrifugal, multistage, vertical turbine, submersible, positive displacement, and chemical dosing pumps.',
      id: 'Pompa sentrifugal, multistage, vertical turbine, submersible, positive displacement, dan pompa dosing kimia.',
    },
    skidLayer: 1,
    imageSrc: '/src/assets/images/product_industrial_pumps_1795853988507.jpg',
    schematic: 'pump',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'compressors',
    order: 2,
    name: { en: 'Compressors', id: 'Kompresor Industri' },
    summary: {
      en: 'Centrifugal, rotary screw, reciprocating, and industrial air compression equipment.',
      id: 'Kompresor sentrifugal, rotary screw, reciprocating, dan unit udara tekan industri.',
    },
    skidLayer: 1,
    imageSrc: '/src/assets/images/product_compressors_thermal_1795853988986.jpg',
    schematic: 'compressor',
    calculatorType: 'compressor_air',
  },
  {
    id: 'heat-exchangers',
    order: 3,
    name: {
      en: 'Heat Exchangers & Thermal Equipment',
      id: 'Heat Exchanger & Peralatan Termal',
    },
    summary: {
      en: 'Shell & tube, plate, air-cooled heat exchangers, and thermal conditioning units.',
      id: 'Heat exchanger shell & tube, plate, air-cooled, dan peralatan pengondisian termal.',
    },
    skidLayer: 2,
    imageSrc: '/src/assets/images/product_compressors_thermal_1795853988986.jpg',
    schematic: 'thermal',
    calculatorType: 'heat_exchanger',
  },
  {
    id: 'industrial-valves',
    order: 4,
    name: { en: 'Industrial Valves', id: 'Valve Industri & Isolasi' },
    summary: {
      en: 'Gate, globe, ball, butterfly, check, plug, and automated isolation/shutdown valves.',
      id: 'Gate, globe, ball, butterfly, check, plug, serta katup isolasi dan shutdown otomatis.',
    },
    skidLayer: 3,
    imageSrc: '/src/assets/images/product_valves_psv_1795853989265.jpg',
    schematic: 'valve',
  },
  {
    id: 'control-valves',
    order: 5,
    name: { en: 'Control Valves & Actuation', id: 'Control Valve & Aktuasi' },
    summary: {
      en: 'Pneumatic, electric, and hydraulic control valves, actuators, accessories, and smart positioners.',
      id: 'Control valve pneumatik, elektrik, hidrolik, aktuator katup, serta smart positioner.',
    },
    skidLayer: 3,
    imageSrc: '/src/assets/images/product_valves_psv_1795853989265.jpg',
    schematic: 'control-valve',
    calculatorType: 'control_valve',
  },
  {
    id: 'pressure-safety',
    order: 6,
    name: { en: 'Pressure Safety & Protection', id: 'Proteksi Tekanan & PSV' },
    summary: {
      en: 'Pressure safety valves (PSV), pressure relief valves (PRV), rupture discs, and protection devices.',
      id: 'Pressure safety valve (PSV), pressure relief valve (PRV), rupture disc, dan perangkat proteksi.',
    },
    skidLayer: 3,
    imageSrc: '/src/assets/images/product_valves_psv_1795853989265.jpg',
    schematic: 'psv',
    calculatorType: 'psv_relief',
  },
  {
    id: 'process-instrumentation',
    order: 7,
    name: { en: 'Process Instrumentation', id: 'Instrumentasi Proses' },
    summary: {
      en: 'Pressure, temperature, flow, level, analytical instruments, and smart process transmitters.',
      id: 'Instrumen tekanan, temperatur, aliran, level, analitik proses, dan transmitter lapangan.',
    },
    skidLayer: 4,
    imageSrc: '/src/assets/images/product_process_instruments_1795853990268.jpg',
    schematic: 'instrument',
  },
  {
    id: 'condition-monitoring',
    order: 8,
    name: {
      en: 'Condition Monitoring & Digital Instrumentation',
      id: 'Pemantauan Kondisi & Instrumentasi Digital',
    },
    summary: {
      en: 'Vibration, temperature, and pressure monitoring sensors, online protection systems, smart instruments, and IIoT devices.',
      id: 'Sensor vibrasi, temperatur, tekanan, sistem pemantauan online, instrumen cerdas, dan perangkat IIoT.',
    },
    skidLayer: 4,
    imageSrc: '/src/assets/images/service_maintenance_reliability_1795848526657.jpg',
    schematic: 'sensor-iiot',
    calculatorType: 'roi_tco',
  },
  {
    id: 'filtration-auxiliaries',
    order: 9,
    name: {
      en: 'Filtration & Process Auxiliaries',
      id: 'Filtrasi & Peralatan Bantu Proses',
    },
    summary: {
      en: 'Industrial filters, strainers, separators, cooling systems, lubrication systems, and conditioning auxiliaries.',
      id: 'Filter industri, strainer, separator, sistem pendingin, sistem pelumasan, dan alat bantu pengondisian.',
    },
    skidLayer: 2,
    imageSrc: '/src/assets/images/product_filtration_aux_1795853990471.jpg',
    schematic: 'filtration',
    calculatorType: 'universal_equipment',
  },
];

interface ProductBlueprintSeed {
  id: string;
  categoryId: IndividualCategoryId;
  nameEn: string;
  nameId: string;
  overviewEn: string;
  overviewId: string;
  principleEn: string;
  principleId: string;
  appsEn: string[];
  appsId: string[];
  specs: { labelEn: string; labelId: string; valEn: string; valId: string }[];
  configsEn: string[];
  configsId: string[];
  materialsEn: string[];
  materialsId: string[];
  standards: string;
  mechIntEn: string;
  mechIntId: string;
  ctrlIntEn: string;
  ctrlIntId: string;
  tags: TechnicalParamTag[];
  relatedProductIds: string[];
  relatedSolutionIds: string[];
  relatedService: ServiceModuleId;
  calculatorType?: AssessmentType;
}

const CAT_BY_ID = Object.fromEntries(
  INDIVIDUAL_CATEGORIES.map((c) => [c.id, c])
) as Record<IndividualCategoryId, IndividualCategoryMeta>;

function buildIndividualProduct(seed: ProductBlueprintSeed): IndividualProduct {
  const cat = CAT_BY_ID[seed.categoryId];
  return {
    id: seed.id,
    categoryId: seed.categoryId,
    skidLayer: cat.skidLayer,
    name: { en: seed.nameEn, id: seed.nameId },
    overview: { en: seed.overviewEn, id: seed.overviewId },
    operatingPrinciple: { en: seed.principleEn, id: seed.principleId },
    applications: { en: seed.appsEn, id: seed.appsId },
    technicalSpecs: seed.specs.map((s) => ({
      label: { en: s.labelEn, id: s.labelId },
      value: { en: s.valEn, id: s.valId },
    })),
    configurations: { en: seed.configsEn, id: seed.configsId },
    materials: { en: seed.materialsEn, id: seed.materialsId },
    standards: seed.standards,
    manufacturerInfo: {
      en: 'Vendor-neutral engineering specification — specific manufacturer / OEM confirmed upon RFQ and technical alignment.',
      id: 'Spesifikasi teknik netral vendor — pabrikan / principal resmi dikonfirmasi saat tahap RFQ dan penyelarasan teknis.',
    },
    availabilityNote: {
      en: 'Configured and sized to application datasheet; lead time and stock availability verified at quotation.',
      id: 'Dikonfigurasi sesuai datasheet aplikasi; ketersediaan stok dan lead time dikonfirmasi saat penawaran resmi.',
    },
    datasheetNote: {
      en: 'OEM datasheets and GA drawings are issued upon RFQ or Technical Consultation based on verified operating conditions.',
      id: 'Datasheet OEM dan gambar dimensi (GA) disediakan melalui permintaan penawaran atau konsultasi teknis sesuai kondisi operasi.',
    },
    mechanicalInterface: { en: seed.mechIntEn, id: seed.mechIntId },
    controlInterface: { en: seed.ctrlIntEn, id: seed.ctrlIntId },
    parameterTags: seed.tags,
    relatedProductIds: seed.relatedProductIds,
    relatedSolutionIds: seed.relatedSolutionIds,
    relatedService: seed.relatedService,
    calculatorType: seed.calculatorType ?? cat.calculatorType,
    imageSrc: cat.imageSrc,
    schematic: cat.schematic,
  };
}

const PRODUCT_SEEDS: ProductBlueprintSeed[] = [
  // =========================================================================
  // 1. PUMPS (6)
  // =========================================================================
  {
    id: 'ind-centrifugal-pumps',
    categoryId: 'pumps',
    nameEn: 'Centrifugal Pumps',
    nameId: 'Pompa Sentrifugal (Centrifugal Pumps)',
    overviewEn:
      'End-suction, between-bearings, and process centrifugal pumps engineered for continuous liquid transfer, circulation, and skid-mounted booster duty.',
    overviewId:
      'Pompa sentrifugal end-suction dan proses untuk transfer fluida kontinu, sirkulasi utilitas, dan tugas booster di atas skid.',
    principleEn:
      'Converts rotational kinetic energy from a motor-driven impeller into hydrodynamic fluid pressure and volumetric flow inside a volute or diffuser casing.',
    principleId:
      'Mengubah energi kinetik putaran impeller menjadi energi tekanan dan aliran fluida melalui rumah volute atau diffuser.',
    appsEn: [
      'Process liquid transfer & tank loading',
      'Cooling water & HVAC chilled water circulation',
      'Hydrocarbon, chemical & refinery utility transfer',
      'Water & wastewater booster stations',
    ],
    appsId: [
      'Transfer cairan proses & pengisian tangki',
      'Sirkulasi cooling water & air pendingin pabrik',
      'Transfer utilitas kimia, oleokimia & hidrokarbon',
      'Stasiun pompa booster air bersih & limbah',
    ],
    specs: [
      {
        labelEn: 'Sizing Basis',
        labelId: 'Basis Pemilihan',
        valEn: 'Sized to process Flow (Q), Total Dynamic Head (TDH), and available NPSHa',
        valId: 'Disesuaikan dengan Debit (Q), Total Dynamic Head (TDH), dan NPSHa sistem',
      },
      {
        labelEn: 'Drive & Speed',
        labelId: 'Penggerak & Putaran',
        valEn: '50/60 Hz fixed speed or VFD-ready IE3/IE4 electric motor',
        valId: 'Motor listrik 50/60 Hz fixed speed atau siap operasi VFD (IE3/IE4)',
      },
      {
        labelEn: 'Sealing Arrangement',
        labelId: 'Sistem Seal',
        valEn: 'Single/double cartridge mechanical seal (API 682 plans) or sealless mag-drive',
        valId: 'Mechanical seal cartridge tunggal/ganda (API 682) atau sealless mag-drive',
      },
    ],
    configsEn: [
      'Horizontal end-suction back pull-out',
      'Axially split / between-bearings process',
      'Baseplate mounted with spacer coupling & guard',
      'Skid-ready duty/standby header configuration',
    ],
    configsId: [
      'Horizontal end-suction tipe back pull-out',
      'Axially split / between-bearings untuk debit besar',
      'Terpasang pada baseplate dengan kopling spacer',
      'Konfigurasi header duty/standby siap paket skid',
    ],
    materialsEn: ['Carbon Steel / Ductile Iron', 'SS316 / CF8M', 'Duplex / Super Duplex', 'Alloy 20 / Hastelloy (on application)'],
    materialsId: ['Carbon Steel / Ductile Iron', 'SS316 / CF8M', 'Duplex / Super Duplex', 'Alloy 20 / Hastelloy (sesuai fluida)'],
    standards: 'API 610 · ISO 5199 · ANSI/ASME B73.1 · API 682',
    mechIntEn: 'ASME B16.5 suction/discharge flanges, eccentric suction reducer, seal flush piping',
    mechIntId: 'Flens hisap/tekan ASME B16.5, eccentric reducer hisap, dan tubing seal flush',
    ctrlIntEn: 'VFD 4–20 mA speed reference, suction/discharge PT interlocks, bearing RTD & vibration pad',
    ctrlIntId: 'Kontrol kecepatan VFD 4–20 mA, interlock tekanan hisap/tekan, RTD bearing & sensor vibrasi',
    tags: ['rotating', 'high-pressure'],
    relatedProductIds: ['ind-multistage-pumps', 'ind-strainers', 'ind-vibration-sensors', 'ind-check-valves'],
    relatedSolutionIds: ['sys-pump-skids', 'sys-pumping-systems', 'sys-fluid-transfer'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'ind-multistage-pumps',
    categoryId: 'pumps',
    nameEn: 'Multistage Pumps',
    nameId: 'Pompa Multistage (Multistage Pumps)',
    overviewEn:
      'Vertical and horizontal multistage centrifugal pumps delivering high differential head for boiler feedwater, RO desalination, and high-pressure wash/boost duties.',
    overviewId:
      'Pompa sentrifugal multistage vertikal dan horizontal bertekanan tinggi untuk air umpan boiler, membran RO, dan sistem booster tekanan tinggi.',
    principleEn:
      'Routes fluid sequentially through multiple impellers in series on a common shaft, multiplying pressure rise stage by stage.',
    principleId:
      'Mengalirkan fluida secara seri melewati beberapa tingkat impeller pada satu poros untuk menghasilkan kenaikan tekanan bertahap.',
    appsEn: ['Boiler feedwater supply', 'Reverse osmosis (RO) high-pressure feed', 'High-head condensate return & descaling'],
    appsId: ['Suplai air umpan boiler (boiler feedwater)', 'Umpan tekanan tinggi membran RO', 'Pengembalian kondensat & booster head tinggi'],
    specs: [
      { labelEn: 'Hydraulic Envelope', labelId: 'Rentang Hidraulik', valEn: 'High differential head, low-to-medium flow per stage count', valId: 'Head diferensial tinggi dengan jumlah stage disesuaikan kurva sistem' },
      { labelEn: 'Orientation', labelId: 'Orientasi', valEn: 'Vertical inline multistage or horizontal ring-section / barrel', valId: 'Vertikal inline multistage atau horizontal ring-section' },
    ],
    configsEn: ['Vertical inline flanged', 'Horizontal ring-section with thrust bearing', 'Minimum-flow recirculation arc protection'],
    configsId: ['Vertikal inline berflens', 'Horizontal ring-section dengan thrust bearing', 'Proteksi bypass resirkulasi minimum-flow'],
    materialsEn: ['SS304 / SS316L hydraulics', 'Cast / Forged Steel pressure casing', 'Duplex SS for high-chloride water'],
    materialsId: ['Hidraulik SS304 / SS316L', 'Casing baja cor/tempa tekanan tinggi', 'Duplex SS untuk air berklorida tinggi'],
    standards: 'API 610 · ISO 5199 · ASME B16.5',
    mechIntEn: 'High-class discharge flange, automatic recirculation valve (ARC) or minimum flow orifice line',
    mechIntId: 'Flens tekan kelas tinggi, jalur resirkulasi aliran minimum / orifice bypass',
    ctrlIntEn: 'Boiler drum level PID / VFD speed trim + high-temp casing & low-suction pressure trips',
    ctrlIntId: 'PID level drum boiler / VFD + trip tekanan hisap rendah & temperatur berlebih',
    tags: ['rotating', 'high-pressure'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-pneumatic-control-valves', 'ind-psv'],
    relatedSolutionIds: ['sys-pump-skids', 'sys-pumping-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'ind-vertical-turbine-pumps',
    categoryId: 'pumps',
    nameEn: 'Vertical Turbine Pumps',
    nameId: 'Pompa Vertical Turbine',
    overviewEn:
      'Deep-well, wet-pit, and canned vertical turbine pumps designed for raw water intake, cooling tower basins, and low-NPSHa hydrocarbon services.',
    overviewId:
      'Pompa vertical turbine untuk sumur dalam, bak hisap terbuka (wet-pit), bak menara pendingin, dan aplikasi NPSHa rendah.',
    principleEn:
      'Submerged bowl assembly lifts fluid vertically through a column pipe while the electric motor or right-angle gear remains above grade on the discharge head.',
    principleId:
      'Susunan bowl terendam mengangkat fluida ke atas melalui pipa kolom sementara motor penggerak berada di atas permukaan lantai.',
    appsEn: ['River/raw water intake stations', 'Cooling tower sump circulation', 'Firewater & low-NPSHa condensate pits'],
    appsId: ['Stasiun intake air baku sungai/waduk', 'Sirkulasi bak cooling tower', 'Pompa pit kondensat NPSHa terbatas'],
    specs: [
      { labelEn: 'Submergence & Column', labelId: 'Kolom & Submergence', valEn: 'Engineered to sump depth, minimum submergence & critical speed check', valId: 'Dirancang sesuai kedalaman bak, batas submergence, dan analisis kecepatan kritis' },
      { labelEn: 'Lubrication', labelId: 'Pelumasan Poros', valEn: 'Product-lubricated or clean external water-flushed line shaft', valId: 'Pelumasan fluida proses atau pembilasan air bersih eksternal' },
    ],
    configsEn: ['Open-pit wet-well bowl & column', 'Canned/barrel vertical pump for closed suction', 'Above-ground or underground discharge head'],
    configsId: ['Tipe wet-pit terendam', 'Tipe barrel/canister untuk hisap tertutup', 'Discharge head di atas atau bawah lantai'],
    materialsEn: ['Cast Iron / Bronze bowls', 'SS316 / Ni-Al-Bronze / Duplex for seawater/corrosive intake'],
    materialsId: ['Cast Iron / Bronze', 'SS316 / Ni-Al-Bronze / Duplex untuk air laut/korosif'],
    standards: 'HI 2.1–2.2 · API 610 (VS1/VS6) · NFPA 20 (where specified)',
    mechIntEn: 'Soleplate anchor framing, strainer basket at suction bell, thrust-bearing motor pedestal',
    mechIntId: 'Rangka soleplate angkur, keranjang strainer di suction bell, dan pedestal motor',
    ctrlIntEn: 'Sump level switch/radar interlock, pre-lube solenoid timer, motor winding & thrust bearing RTDs',
    ctrlIntId: 'Interlock level bak hisap, timer pre-lube, serta sensor RTD lilitan & bearing',
    tags: ['rotating'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-level-instruments', 'ind-check-valves'],
    relatedSolutionIds: ['sys-pumping-systems', 'sys-circulation-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'ind-submersible-pumps',
    categoryId: 'pumps',
    nameEn: 'Submersible Pumps',
    nameId: 'Pompa Submersible',
    overviewEn:
      'Close-coupled submersible dewatering, wastewater, and slurry pumps built for submerged sump operation with double mechanical seals and moisture protection.',
    overviewId:
      'Pompa submersible close-coupled untuk dewatering tambang, air limbah industri, dan lumpur dengan proteksi seal ganda dan sensor kelembaban.',
    principleEn:
      'Hermetically sealed electric motor coupled directly to a submerged impeller runs immersed in the pumped medium for cooling without priming.',
    principleId:
      'Motor listrik kedap air terhubung langsung ke impeller dan tercelup dalam fluida sehingga tidak memerlukan priming hisap.',
    appsEn: ['Mine dewatering & pit drainage', 'Industrial wastewater & effluent lift stations', 'Sludge & stormwater sump transfer'],
    appsId: ['Dewatering tambang & drainase pit', 'Stasiun pompa air limbah & efluen', 'Transfer lumpur & bak penampungan'],
    specs: [
      { labelEn: 'Ingress Protection', labelId: 'Proteksi Motor', valEn: 'IP68 continuous submersion with thermal & seal-leakage probes', valId: 'IP68 terendam kontinu dilengkapi sensor panas motor & kebocoran seal' },
      { labelEn: 'Solids Passage', labelId: 'Kapasitas Padatan', valEn: 'Vortex, channel, or agitator impeller matched to solids size', valId: 'Impeller vortex, channel, atau agitator sesuai ukuran padatan' },
    ],
    configsEn: ['Guide-rail auto-coupling installation', 'Portable dewatering frame', 'Agitator-equipped slurry duty'],
    configsId: ['Instalasi auto-coupling rel pemandu', 'Rangka portabel dewatering', 'Dilengkapi agitator untuk slurry'],
    materialsEn: ['Cast Iron', 'High-Chrome Alloy (abrasive)', 'SS316 (corrosive effluent)'],
    materialsId: ['Cast Iron', 'High-Chrome Alloy (abrasif)', 'SS316 (limbah korosif)'],
    standards: 'IEC 60034 · IP68 · Ex d (hazardous zone optional)',
    mechIntEn: 'Guide-rail duckfoot bend, lifting chain, check & gate valve pit manifold',
    mechIntId: 'Duckfoot bend rel pemandu, rantai angkat, dan manifold check/gate valve di atas pit',
    ctrlIntEn: 'Seal moisture probe relay, stator PTC/Klixon trip, ultrasonic/float wet-well level lead-lag',
    ctrlIntId: 'Relai sensor kebocoran seal, trip PTC stator, serta kontrol level bak lead-lag',
    tags: ['rotating'],
    relatedProductIds: ['ind-level-instruments', 'ind-check-valves', 'ind-gate-valves'],
    relatedSolutionIds: ['sys-pumping-systems', 'sys-fluid-transfer'],
    relatedService: 'maintenance-reliability',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'ind-pd-pumps',
    categoryId: 'pumps',
    nameEn: 'Positive Displacement Pumps',
    nameId: 'Pompa Positive Displacement',
    overviewEn:
      'Rotary gear, twin/progressive-cavity screw, and lobe pumps built for viscous hydrocarbons, polymers, palm olein, molasses, and shear-sensitive fluids.',
    overviewId:
      'Pompa gear, screw (progressive cavity/twin screw), dan lobe untuk fluida berviskositas tinggi seperti minyak berat, polimer, dan produk oleokimia.',
    principleEn:
      'Traps fixed fluid volumes inside rotating cavities and displaces them smoothly to discharge with flow nearly independent of downstream pressure.',
    principleId:
      'Memerangkap volume fluida tetap di antara elemen berputar dan mendorongnya secara kontinu sehingga debit relatif stabil terhadap perubahan tekanan.',
    appsEn: ['Heavy fuel oil & bitumen transfer', 'Palm oil, fatty acid & viscous polymer transport', 'Lube-oil circulation & high-viscosity blending'],
    appsId: ['Transfer heavy fuel oil & bitumen', 'Transfer minyak sawit, asam lemak & polimer kental', 'Sirkulasi oli pelumas & pencampuran'],
    specs: [
      { labelEn: 'Viscosity Capability', labelId: 'Rentang Viskositas', valEn: 'Suitable for elevated & variable fluid viscosities (cP/cSt)', valId: 'Dirancang untuk viskositas tinggi maupun berubah-ubah (cP/cSt)' },
      { labelEn: 'Overpressure Rule', labelId: 'Proteksi Tekanan', valEn: 'Mandatory external PSV or calibrated relief protection on discharge', valId: 'Wajib dilengkapi PSV/PRV terkalibrasi pada sisi keluaran' },
    ],
    configsEn: ['Internal/external gear with steam/oil jacket', 'Progressive cavity / twin screw', 'Baseplate with gearbox or VFD drive'],
    configsId: ['Gear internal/eksternal dengan jaket pemanas', 'Progressive cavity / twin screw', 'Baseplate dengan gearbox atau VFD'],
    materialsEn: ['Cast Steel / Ductile Iron', 'SS316 with hardened rotors', 'Viton/PTFE/NBR elastomers per fluid'],
    materialsId: ['Cast Steel / Ductile Iron', 'SS316 dengan rotor diperkeras', 'Elastomer Viton/PTFE/NBR sesuai fluida'],
    standards: 'API 676 · ASME B16.5 · API 682',
    mechIntEn: 'Low-loss suction strainer, thermal jacket connections, mandatory discharge PSV branch',
    mechIntId: 'Strainer hisap berhambatan rendah, koneksi jaket pemanas, serta cabang PSV wajib di sisi tekan',
    ctrlIntEn: 'VFD flow-proportioning speed control, high-discharge pressure switch (PSHH) & dry-run protection',
    ctrlIntId: 'Kontrol kecepatan VFD proporsional aliran, sakelar PSHH & proteksi dry-run',
    tags: ['rotating', 'high-pressure'],
    relatedProductIds: ['ind-psv', 'ind-strainers', 'ind-flow-instruments'],
    relatedSolutionIds: ['sys-fluid-transfer', 'sys-pump-skids'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
  },
  {
    id: 'ind-chemical-dosing-pumps',
    categoryId: 'pumps',
    nameEn: 'Chemical Dosing Pumps',
    nameId: 'Pompa Dosing Kimia (Chemical Dosing Pumps)',
    overviewEn:
      'Hydraulically actuated diaphragm and mechanically driven metering pumps delivering repeatable chemical injection rates against process line pressure.',
    overviewId:
      'Pompa metering diafragma hidrolik maupun mekanik untuk injeksi bahan kimia secara presisi dan berulang terhadap tekanan pipa proses.',
    principleEn:
      'Reciprocating plunger or hydraulically balanced PTFE diaphragm displaces an adjustable swept volume per stroke via check-ball valves.',
    principleId:
      'Plunger atau diafragma PTFE seimbang bergerak bolak-balik memindahkan volume langkah terukur melalui katup bola hisap/tekan.',
    appsEn: ['Boiler oxygen scavenger & phosphate dosing', 'Water/wastewater coagulant & hypochlorite injection', 'Corrosion & scale inhibitor injection in pipelines'],
    appsId: ['Injeksi kimia boiler & air pendingin', 'Dosing koagulan & hipoklorit pengolahan air', 'Injeksi inhibitor korosi & kerak pada pipa proses'],
    specs: [
      { labelEn: 'Metering Accuracy', labelId: 'Akurasi Dosing', valEn: 'High repeatability when fitted with backpressure & calibration column', valId: 'Akurasi ulang tinggi bila dipadukan dengan backpressure valve & gelas kalibrasi' },
      { labelEn: 'Stroke & Speed', labelId: 'Pengaturan Laju', valEn: 'Manual micrometer stroke + optional 4–20 mA actuator or VFD', valId: 'Mikrometer langkah manual + opsi aktuator 4–20 mA atau VFD' },
    ],
    configsEn: ['Simplex or multiplexed heads', 'Single or double diaphragm with rupture detection', 'Skid-ready duty/standby injection train'],
    configsId: ['Kepala tunggal (simplex) atau multipel', 'Diafragma ganda dengan deteksi kebocoran', 'Rangkaian duty/standby siap skid dosing'],
    materialsEn: ['SS316L', 'PVC / PVDF / PP', 'Alloy C-276 / PTFE liquid ends'],
    materialsId: ['SS316L', 'PVC / PVDF / PP', 'Alloy C-276 / diafragma PTFE'],
    standards: 'API 675 · ASME B31.3',
    mechIntEn: 'Calibration pot, pulsation dampener, backpressure valve, PSV & injection quill tie-in',
    mechIntId: 'Gelas kalibrasi, pulsation dampener, backpressure valve, PSV & injection quill',
    ctrlIntEn: '4–20 mA flow-paced dosing signal, diaphragm-rupture alarm switch & tank low-level trip',
    ctrlIntId: 'Sinyal dosing 4–20 mA proporsional flow, alarm pecah diafragma & trip level tangki rendah',
    tags: ['rotating', 'high-pressure', 'modulating-control'],
    relatedProductIds: ['ind-psv', 'ind-prv', 'ind-flow-instruments', 'ind-level-instruments'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-pump-skids'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
  },

  // =========================================================================
  // 2. COMPRESSORS (4)
  // =========================================================================
  {
    id: 'ind-centrifugal-compressors',
    categoryId: 'compressors',
    nameEn: 'Centrifugal Compressors',
    nameId: 'Kompresor Sentrifugal',
    overviewEn:
      'High-capacity dynamic centrifugal compressors for continuous process gas boosting, plant air utilities, and large-volume industrial compression.',
    overviewId:
      'Kompresor sentrifugal dinamis berkapasitas besar untuk kompresi gas proses kontinu, udara pabrik terpusat, dan layanan industri berat.',
    principleEn:
      'Accelerates gas radially through high-speed impellers and converts velocity energy into static pressure across stationary diffusers.',
    principleId:
      'Mempercepat aliran gas melalui impeller berkecepatan tinggi lalu mengubah energi kinetik menjadi tekanan statis pada diffuser.',
    appsEn: ['Large plant air & instrument air headers', 'Process gas & petrochemical compression trains', 'Air separation & utility turbo-compression'],
    appsId: ['Header udara pabrik skala besar', 'Kompresi gas proses petrokimia & migas', 'Unit separasi udara & utilitas energi'],
    specs: [
      { labelEn: 'Operating Envelope', labelId: 'Batas Operasi', valEn: 'Continuous oil-free flow; requires anti-surge control envelope', valId: 'Aliran bebas oli kontinu; membutuhkan sistem kontrol anti-surge' },
    ],
    configsEn: ['Integrally geared multi-stage', 'Single-stage process barrel/split casing', 'IGV / diffuser vane capacity control'],
    configsId: ['Multi-stage integrally geared', 'Single-stage atau barrel proses', 'Kontrol kapasitas inlet guide vane (IGV)'],
    materialsEn: ['Alloy steel / SS impellers', 'Cast/forged carbon or stainless casing'],
    materialsId: ['Impeller baja paduan / stainless steel', 'Casing baja cor/tempa sesuai gas'],
    standards: 'API 617 · API 672 · API 670 (vibration)',
    mechIntEn: 'Anti-surge recycle loop, intercoolers, knockout drums & pressurized lube-oil console',
    mechIntId: 'Loop resirkulasi anti-surge, intercooler, separator & konsol pelumasan bertekanan',
    ctrlIntEn: 'Anti-surge PID controller, IGV actuator, API 670 proximity vibration & surge-limit telemetry',
    ctrlIntId: 'Kontroler anti-surge, aktuator IGV, sensor vibrasi API 670 & telemetri batas surge',
    tags: ['rotating', 'high-pressure'],
    relatedProductIds: ['ind-lubrication-systems', 'ind-vibration-sensors', 'ind-pneumatic-control-valves', 'ind-shell-tube-he'],
    relatedSolutionIds: ['sys-compressor-skids', 'sys-process-control'],
    relatedService: 'engineering-solutions',
    calculatorType: 'compressor_air',
  },
  {
    id: 'ind-screw-compressors',
    categoryId: 'compressors',
    nameEn: 'Screw Compressors',
    nameId: 'Kompresor Screw (Rotary Screw)',
    overviewEn:
      'Oil-flooded and oil-free rotary screw compressors engineered for steady industrial air and process gas compression with VFD turndown efficiency.',
    overviewId:
      'Kompresor rotary screw (oil-flooded maupun oil-free) untuk suplai udara tekan industri dan gas proses dengan efisiensi pengaturan VFD.',
    principleEn:
      'Intermeshing male and female helical rotors progressively trap and reduce gas chamber volume smoothly with minimal pulsation.',
    principleId:
      'Sepasang rotor heliks saling mengunci memperkecil volume ruang gas secara kontinu dengan pulsasi sangat rendah.',
    appsEn: ['General plant compressed air & pneumatic tools', 'Instrument air packages with dryer integration', 'Process vapor & fuel gas boosting'],
    appsId: ['Udara tekan pabrik & sistem pneumatik', 'Paket instrument air terintegrasi pengering', 'Kompresi gas proses & fuel gas booster'],
    specs: [
      { labelEn: 'Capacity Control', labelId: 'Kontrol Beban', valEn: 'Load/unload modulation or VFD variable-speed energy optimization', valId: 'Modulasi load/unload atau VFD untuk penghematan energi beban parsial' },
    ],
    configsEn: ['Oil-injected rotary screw', 'Two-stage dry oil-free screw', 'Open skid or acoustic canopy frame'],
    configsId: ['Rotary screw berpelumas oli', 'Oil-free dry screw dua tahap', 'Rangka skid terbuka atau kanopi akustik'],
    materialsEn: ['Cast Iron / Steel airend', 'Precision-machined alloy steel / coated rotors'],
    materialsId: ['Casing besi cor / baja', 'Rotor baja presisi dengan lapisan pelindung'],
    standards: 'ISO 1217 · ISO 8573-1 · ASME Sec. VIII (separator/receiver)',
    mechIntEn: 'Oil separator vessel, air/water aftercooler, moisture trap & discharge check/isolation header',
    mechIntId: 'Tangki separator oli, aftercooler, pembuang kondensat & header isolasi keluaran',
    ctrlIntEn: 'Master sequencer / VFD speed control, separator ΔP, discharge high-temp trip & power telemetry',
    ctrlIntId: 'Sekuenser master / kontrol VFD, ΔP separator, trip temperatur tinggi & monitoring daya',
    tags: ['rotating'],
    relatedProductIds: ['ind-industrial-air-compressors', 'ind-separators', 'ind-psv'],
    relatedSolutionIds: ['sys-compressor-skids', 'sys-utility-skids'],
    relatedService: 'engineering-solutions',
    calculatorType: 'compressor_air',
  },
  {
    id: 'ind-reciprocating-compressors',
    categoryId: 'compressors',
    nameEn: 'Reciprocating Compressors',
    nameId: 'Kompresor Reciprocating',
    overviewEn:
      'Heavy-duty positive-displacement piston compressors built for high compression ratios, variable gas molecular weights, and high-pressure process gas service.',
    overviewId:
      'Kompresor piston tugas berat untuk rasio kompresi tinggi, komposisi gas bervariasi, dan layanan gas proses bertekanan tinggi.',
    principleEn:
      'Crankshaft-driven pistons compress gas inside double-acting or single-acting cylinders fitted with suction and discharge plate/poppet valves.',
    principleId:
      'Piston yang digerakkan poros engkol menekan gas di dalam silinder melalui katup isap dan katup tekan satu arah.',
    appsEn: ['High-pressure CNG, hydrogen, nitrogen & process gas', 'Oil & gas vapor recovery & gas lift', 'High-pressure air or hydrotest boosting'],
    appsId: ['Kompresi gas hidrogen, nitrogen & CNG bertekanan tinggi', 'Vapor recovery & gas lift migas', 'Booster tekanan tinggi industri proses'],
    specs: [
      { labelEn: 'Pressure & Pulsation', labelId: 'Tekanan & Pulsasi', valEn: 'Requires suction/discharge pulsation bottles and PSV per stage', valId: 'Memerlukan pulsation bottle dan PSV pengaman di setiap tahap kompresi' },
    ],
    configsEn: ['Lubricated or non-lubricated PTFE-ring cylinders', 'Single to multi-stage balanced-opposed frame', 'Step unloading / bypass capacity control'],
    configsId: ['Silinder berpelumas atau non-lube cincin PTFE', 'Konfigurasi satu hingga multi-stage', 'Kontrol kapasitas unloader / bypass'],
    materialsEn: ['Forged steel / Ductile iron cylinders', 'SS316 / 17-4PH valve assemblies'],
    materialsId: ['Silinder baja tempa / ductile iron', 'Katup kompressor SS316 / baja tahan aus'],
    standards: 'API 618 · API 11P · ASME Sec. VIII · API 520',
    mechIntEn: 'Suction scrubber, pulsation dampeners, interstage coolers, stage PSVs & purge vents',
    mechIntId: 'Scrubber hisap, pulsation dampener, cooler antar-tahap, PSV per stage & jalur vent',
    ctrlIntEn: 'Cylinder discharge temp RTDs, rod-drop/frame vibration monitor, lube-no-flow & high-level scrubber ESD',
    ctrlIntId: 'RTD temperatur tiap silinder, monitor vibrasi frame, aliran oli pelumas & ESD scrubber',
    tags: ['rotating', 'high-pressure'],
    relatedProductIds: ['ind-psv', 'ind-separators', 'ind-vibration-sensors', 'ind-shell-tube-he'],
    relatedSolutionIds: ['sys-compressor-skids', 'sys-custom-skids'],
    relatedService: 'maintenance-reliability',
    calculatorType: 'compressor_air',
  },
  {
    id: 'ind-industrial-air-compressors',
    categoryId: 'compressors',
    nameEn: 'Industrial Air Compressors',
    nameId: 'Kompresor Udara Industri',
    overviewEn:
      'Complete plant air and instrument air compressor packages paired with receivers, dryers, and filtration to supply clean, dry compressed air across facility headers.',
    overviewId:
      'Unit kompresor udara pabrik dan udara instrumen yang siap dipadukan dengan air receiver, dryer, dan filter untuk suplai udara bersih dan kering.',
    principleEn:
      'Compresses ambient filtered air to network pressure (typically 6–10 barg), cools moisture out, and delivers stabilized airflow to receivers and dryers.',
    principleId:
      'Mengompresi udara terfiltrasi ke tekanan jaringan pabrik, mendinginkan uap air, dan menyalurkannya ke tangki receiver serta pengering.',
    appsEn: ['Instrument air for pneumatic control valves & ESD actuators', 'Plant utility air, packaging & pneumatic conveyors', 'Workshop & sandblasting/process air networks'],
    appsId: ['Udara instrumen untuk control valve & aktuator ESD', 'Udara utilitas lini produksi & pengemasan', 'Jaringan udara pabrik umum'],
    specs: [
      { labelEn: 'Air Quality Target', labelId: 'Kualitas Udara', valEn: 'Configurable to ISO 8573-1 purity class when paired with dryer & filter train', valId: 'Dapat dikonfigurasi menuju kelas ISO 8573-1 bersama unit dryer dan filter' },
    ],
    configsEn: ['Fixed-speed or VFD rotary screw', 'Integrated tank-mounted or modular skid', 'Twin-tower desiccant or refrigerated dryer pairing'],
    configsId: ['Rotary screw fixed-speed atau VFD', 'Tipe terpasang di tangki atau paket skid modular', 'Pasangan dryer desiccant atau refrigerasi'],
    materialsEn: ['Painted industrial steel enclosure', 'ASME carbon steel or SS air receiver'],
    materialsId: ['Rangka baja industri berlapis pelindung', 'Tangki receiver ASME baja karbon / SS'],
    standards: 'ISO 8573-1 · ISO 1217 · ASME Sec. VIII',
    mechIntEn: 'Air receiver nozzle, automatic condensate drain header, isolation & bypass valves',
    mechIntId: 'Koneksi air receiver, header auto-drain kondensat, serta katup isolasi dan bypass',
    ctrlIntEn: 'Header pressure transducer, dew-point hygrometer alarm, multi-unit lead/lag controller',
    ctrlIntId: 'Transmitter tekanan header, alarm dew-point & kontroler lead/lag multi-kompresor',
    tags: ['rotating'],
    relatedProductIds: ['ind-screw-compressors', 'ind-industrial-filters', 'ind-psv', 'ind-pressure-instruments'],
    relatedSolutionIds: ['sys-compressor-skids', 'sys-utility-skids'],
    relatedService: 'engineering-solutions',
    calculatorType: 'compressor_air',
  },

  // =========================================================================
  // 3. HEAT EXCHANGERS & THERMAL EQUIPMENT (4)
  // =========================================================================
  {
    id: 'ind-shell-tube-he',
    categoryId: 'heat-exchangers',
    nameEn: 'Shell & Tube Heat Exchangers',
    nameId: 'Shell & Tube Heat Exchanger',
    overviewEn:
      'Rugged TEMA-class tubular heat exchangers engineered for high pressure, high temperature, condensing, and fouling-prone industrial duties.',
    overviewId:
      'Heat exchanger tipe shell & tube standar TEMA yang tangguh untuk tekanan tinggi, temperatur tinggi, kondensasi, dan fluida berpotensi fouling.',
    principleEn:
      'Transfers thermal energy across metallic tube walls separating a tube-side fluid stream from a baffled shell-side cross-flow stream.',
    principleId:
      'Memindahkan energi panas melalui dinding pipa logam yang memisahkan fluida di dalam tube dan fluida bersirkulasi di sisi shell.',
    appsEn: ['Process heating, cooling & steam condensation', 'Compressor intercooling & lube-oil cooling', 'Crude/chemical heat recovery trains'],
    appsId: ['Pemanasan, pendinginan & kondensasi uap proses', 'Intercooler kompresor & pendingin oli pelumas', 'Pemulihan panas (heat recovery) pabrik proses'],
    specs: [
      { labelEn: 'Thermal Rating', labelId: 'Basis Desain Termal', valEn: 'Engineered to heat duty (kW), LMTD, fouling factors & allowable ΔP', valId: 'Dirancang sesuai beban panas (kW), LMTD, faktor fouling & batas ΔP' },
    ],
    configsEn: ['Fixed tubesheet (BEM)', 'U-tube removable bundle (BEU)', 'Floating head pull-through (AES / AET)'],
    configsId: ['Fixed tubesheet (BEM)', 'U-tube bundle dapat dilepas (BEU)', 'Floating head untuk pembersihan mudah'],
    materialsEn: ['Carbon Steel shell / SS304/316L tubes', 'Duplex / Titanium / Cu-Ni (seawater)', 'Chrome-Moly alloy (high temp)'],
    materialsId: ['Shell baja karbon / tube SS304/316L', 'Duplex / Titanium / Cu-Ni (air laut)', 'Baja paduan temperatur tinggi'],
    standards: 'ASME Sec. VIII Div. 1 · TEMA Class R / C / B',
    mechIntEn: 'Shell/tube flanged nozzles, thermal expansion bellows (where needed), PSV & vent/drain ports',
    mechIntId: 'Nozzle flens shell/tube, vent/drain, serta dudukan PSV ekspansi termal',
    ctrlIntEn: 'Inlet/outlet RTD temperature transmitters, condensate level control & bypass modulating valve',
    ctrlIntId: 'Sensor temperatur RTD masuk/keluar, kontrol level kondensat & control valve bypass',
    tags: ['thermal-duty', 'high-pressure'],
    relatedProductIds: ['ind-plate-he', 'ind-temperature-instruments', 'ind-pneumatic-control-valves', 'ind-psv'],
    relatedSolutionIds: ['sys-heat-transfer-systems', 'sys-industrial-cooling'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
  },
  {
    id: 'ind-plate-he',
    categoryId: 'heat-exchangers',
    nameEn: 'Plate Heat Exchangers',
    nameId: 'Plate Heat Exchanger (PHE)',
    overviewEn:
      'Compact gasketed, brazed, and semi-welded plate heat exchangers delivering high heat-transfer coefficients and minimal skid footprint.',
    overviewId:
      'Heat exchanger tipe plate (gasketed, brazed, dan semi-welded) dengan efisiensi perpindahan panas tinggi serta ukuran kompak untuk paket skid.',
    principleEn:
      'Corrugated thin metal plates create turbulent counter-current channels alternating between hot and cold streams with close temperature approaches.',
    principleId:
      'Susunan pelat logam bergelombang menciptakan aliran turbulen berlawanan arah dengan efisiensi transfer panas tinggi dalam ruang kecil.',
    appsEn: ['Closed-loop cooling water & chiller heat rejection', 'Palm oil / oleochemical & food-grade heating/cooling', 'Hydraulic & seal-oil cooling modules'],
    appsId: ['Penukar panas sirkuit tertutup cooling water & chiller', 'Pemanasan/pendinginan oleokimia & sawit', 'Modul pendingin oli hidrolik & mechanical seal'],
    specs: [
      { labelEn: 'Footprint Advantage', labelId: 'Keunggulan Ruang', valEn: 'High U-value and expandable plate pack within compact frame', valId: 'Nilai U tinggi dan kapasitas pelat dapat ditambah pada rangka kompak' },
    ],
    configsEn: ['Gasketed serviceable frame', 'Vacuum-brazed compact stainless/copper', 'Semi-welded for aggressive media'],
    configsId: ['Rangka bergasket mudah dibersihkan', 'Brazed kompak tanpa gasket', 'Semi-welded untuk fluida agresif'],
    materialsEn: ['SS316L / Titanium / SMO-254 plates', 'EPDM / NBR / Viton gaskets'],
    materialsId: ['Pelat SS316L / Titanium / SMO-254', 'Gasket EPDM / NBR / Viton sesuai temperatur'],
    standards: 'ASME Sec. VIII · API 662 · PED',
    mechIntEn: 'Studded frame connections or flanged end-plates, upstream strainer to prevent channel plugging',
    mechIntId: 'Koneksi flens/studded di pelat rangka dan strainer hulu untuk mencegah penyumbatan kanal',
    ctrlIntEn: 'Cold/hot side temperature transmitters, differential pressure check & 3-way or 2-way modulating valve',
    ctrlIntId: 'Sensor temperatur sisi panas/dingin, monitoring ΔP & control valve modulasi',
    tags: ['thermal-duty'],
    relatedProductIds: ['ind-shell-tube-he', 'ind-strainers', 'ind-temperature-instruments'],
    relatedSolutionIds: ['sys-heat-transfer-systems', 'sys-industrial-cooling'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
  },
  {
    id: 'ind-air-cooled-he',
    categoryId: 'heat-exchangers',
    nameEn: 'Air Cooled Heat Exchangers',
    nameId: 'Air Cooled Heat Exchanger (Fin-Fan)',
    overviewEn:
      'Finned-tube air-cooled coolers rejecting process or lube-oil heat directly to ambient air without cooling tower water consumption.',
    overviewId:
      'Pendingin berpendingin udara (fin-fan cooler) yang membuang panas proses atau pelumas langsung ke udara luar tanpa konsumsi air pendingin.',
    principleEn:
      'Axial fans drive ambient air across externally finned tube bundles carrying the hot process fluid inside.',
    principleId:
      'Kipas aksial mengalirkan udara ambien melewati susunan pipa bersirip (finned tube) yang dialiri fluida panas.',
    appsEn: ['Water-scarce remote compressor & gas cooling skids', 'Closed-loop hydraulic/lube-oil cooling', 'Process overhead condensing & jacket cooling'],
    appsId: ['Skid kompresor & gas di lokasi minim air bersih', 'Pendinginan oli pelumas/hidrolik tertutup', 'Pendinginan jaket mesin & fluida proses'],
    specs: [
      { labelEn: 'Ambient Basis', labelId: 'Basis Desain Udara', valEn: 'Sized to site maximum dry-bulb ambient temperature and fan noise limits', valId: 'Dirancang berdasarkan temperatur udara ambien maksimum dan batas kebisingan fan' },
    ],
    configsEn: ['Forced draft or induced draft bay', 'Fixed-pitch or VFD variable fan speed', 'Optional louver & winterization controls'],
    configsId: ['Konfigurasi forced draft atau induced draft', 'Kipas fixed atau berkecepatan VFD', 'Opsional louver kontrol aliran udara'],
    materialsEn: ['Carbon/SS core tubes with Aluminum extruded/embedded fins', 'Galvanized steel plenum structure'],
    materialsId: ['Pipa inti baja karbon/SS dengan sirip aluminium', 'Struktur plenum baja galvanis'],
    standards: 'API 661 / ISO 13706 · ASME Sec. VIII',
    mechIntEn: 'Header box flanged nozzles, fan plenum structural mount, vibration switch on fan shaft',
    mechIntId: 'Nozzle header box, dudukan struktur plenum kipas & vibration switch pada poros kipas',
    ctrlIntEn: 'VFD fan speed PID tied to outlet fluid temp, fan vibration trip & motor overload feedback',
    ctrlIntId: 'PID kecepatan kipas VFD dari temperatur keluaran, trip vibrasi kipas & status motor',
    tags: ['thermal-duty'],
    relatedProductIds: ['ind-shell-tube-he', 'ind-screw-compressors', 'ind-vibration-sensors'],
    relatedSolutionIds: ['sys-industrial-cooling', 'sys-compressor-skids'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
  },
  {
    id: 'ind-thermal-conditioning',
    categoryId: 'heat-exchangers',
    nameEn: 'Thermal Conditioning Equipment',
    nameId: 'Peralatan Pengondisian Termal',
    overviewEn:
      'Inline electric process heaters, steam-injection/indirect heating units, and temperature control tempering modules for viscosity and freeze protection.',
    overviewId:
      'Pemanas proses elektrik inline, pemanas uap tidak langsung, dan modul kontrol temperatur untuk menjaga viskositas dan mencegah pembekuan fluida.',
    principleEn:
      'Delivers controlled watt-density electrical heating or modulated steam/thermal-oil heat transfer directly into flowing or vessel-held process media.',
    principleId:
      'Menyalurkan energi panas terkendali dari elemen listrik atau media pemanas uap/thermal oil ke aliran fluida proses.',
    appsEn: ['Heavy fuel oil, palm olein & wax viscosity preheating', 'Gas dew-point preheating ahead of pressure letdown', 'Seal/lube-oil cold-start warming'],
    appsId: ['Pemanasan awal fuel oil, olein & fluida kental', 'Pemanasan gas sebelum penurunan tekanan (Joule-Thomson)', 'Pemanasan awal oli pelumas saat start dingin'],
    specs: [
      { labelEn: 'Control Protection', labelId: 'Proteksi Termal', valEn: 'Dual-loop process temperature control + independent sheath over-temp safety limit', valId: 'Kontrol temperatur proses + sensor batas aman over-temperature elemen independen' },
    ],
    configsEn: ['Flanged inline circulation electric heater', 'Steam/thermal-oil jacketed heat module', 'Thyristor (SCR) or contactor stepped power'],
    configsId: ['Heater sirkulasi inline berflens', 'Modul pemanas berjaket uap/thermal oil', 'Kontrol daya SCR thyristor atau kontaktor'],
    materialsEn: ['Incoloy 800/825 / SS316L heater elements', 'CS / SS316 pressure vessel shell'],
    materialsId: ['Elemen Incoloy 800/825 / SS316L', 'Bejana baja karbon / SS316'],
    standards: 'ASME Sec. VIII · IEC/ATEX Ex d/e (hazardous area optional)',
    mechIntEn: 'Inline flanged vessel, drain/vent ports, thermal relief PSV & insulation cladding',
    mechIntId: 'Bejana flens inline, port drain/vent, PSV ekspansi termal & jaket insulasi',
    ctrlIntEn: 'SCR 4–20 mA power modulation, high-element-skin TSHH shutdown & low-flow interlock',
    ctrlIntId: 'Modulasi SCR 4–20 mA, shutdown TSHH elemen pemanas & interlock aliran minimum',
    tags: ['thermal-duty', 'modulating-control'],
    relatedProductIds: ['ind-temperature-instruments', 'ind-psv', 'ind-pneumatic-control-valves'],
    relatedSolutionIds: ['sys-heating-thermal-systems', 'sys-heat-transfer-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
  },

  // =========================================================================
  // 4. INDUSTRIAL VALVES (7)
  // =========================================================================
  {
    id: 'ind-gate-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Gate Valves',
    nameId: 'Gate Valve',
    overviewEn:
      'Bolted-bonnet and pressure-seal gate valves providing full-bore, minimal pressure-drop bidirectional isolation on main headers and pump lines.',
    overviewId:
      'Gate valve untuk isolasi aliran dua arah secara penuh dengan hilang tekan sangat rendah pada header utama dan jalur pompa.',
    principleEn:
      'A linear wedge or parallel slide gate moves perpendicular to flow, offering unobstructed full bore when open and tight metal/resilient seating when closed.',
    principleId:
      'Gerbang (wedge/slide) bergerak tegak lurus terhadap aliran sehingga membuka penuh tanpa hambatan atau menutup rapat saat isolasi.',
    appsEn: ['Main header isolation', 'Pump suction/discharge block valves', 'High-pressure steam and oil/gas trunklines'],
    appsId: ['Isolasi header utama pabrik', 'Katup blok hisap/tekan pompa', 'Jalur uap dan pipa migas bertekanan tinggi'],
    specs: [
      { labelEn: 'Service Role', labelId: 'Fungsi Operasi', valEn: 'Strictly on/off open-close isolation (not for throttling)', valId: 'Khusus buka/tutup penuh untuk isolasi (bukan untuk throttling)' },
    ],
    configsEn: ['OS&Y rising stem / non-rising stem', 'Flexible or solid wedge; through-conduit slab', 'Handwheel, bevel gear, or electric multi-turn actuator'],
    configsId: ['OS&Y rising stem / non-rising stem', 'Wedge solid/fleksibel atau through-conduit', 'Handwheel, bevel gear, atau aktuator elektrik'],
    materialsEn: ['ASTM A216 WCB / A105', 'A351 CF8M / F316', 'Stellite 6 hardfaced trim'],
    materialsId: ['ASTM A216 WCB / A105', 'SS316 CF8M / F316', 'Trim Stellite 6 tahan aus'],
    standards: 'API 600 · API 602 · API 6D · ASME B16.34',
    mechIntEn: 'Flanged RF/RTJ, butt-weld, or socket-weld line connections',
    mechIntId: 'Sambungan flens RF/RTJ, butt-weld, atau socket-weld',
    ctrlIntEn: 'Manual lockable handwheel or multi-turn electric actuator with torque & limit switches',
    ctrlIntId: 'Handwheel dengan fasilitas lockout atau aktuator elektrik multi-turn',
    tags: ['high-pressure'],
    relatedProductIds: ['ind-globe-valves', 'ind-ball-valves', 'ind-check-valves'],
    relatedSolutionIds: ['sys-pumping-systems', 'sys-fluid-transfer'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-globe-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Globe Valves',
    nameId: 'Globe Valve',
    overviewEn:
      'Manual and gear-operated globe valves engineered for positive shutoff, controlled manual throttling, and bypass regulation across utility and steam systems.',
    overviewId:
      'Globe valve manual untuk penutupan presisi, pengaturan aliran manual (throttling), serta jalur bypass uap dan utilitas.',
    principleEn:
      'A linear disc or parabolic plug moves vertically onto an annular seat parallel to flow path, allowing progressive opening and tight seating force.',
    principleId:
      'Disk atau plug bergerak vertikal terhadap dudukan untuk mengatur bukaan aliran secara bertahap dengan gaya tutup rapat.',
    appsEn: ['Manual bypass loops around control valves', 'Steam header warmup, drain & vent throttling', 'Cooling water balancing headers'],
    appsId: ['Jalur bypass manual di sekitar control valve', 'Katup pemanasan awal, drain & vent jalur uap', 'Penyeimbangan aliran cooling water'],
    specs: [
      { labelEn: 'Stem Sealing', labelId: 'Seal Stem', valEn: 'Graphite packing or zero-leakage bellow-seal stem for thermal oil/toxic lines', valId: 'Packing grafit atau bellow-seal bebas bocor untuk fluida panas/beracun' },
    ],
    configsEn: ['Straight pattern, Y-pattern, or angle body', 'Parabolic throttling or stop-check disc', 'Bellow-seal bonnet option'],
    configsId: ['Bodi lurus, Y-pattern, atau sudut (angle)', 'Disk throttling parabolik atau stop-check', 'Opsi bonnet bellow-seal'],
    materialsEn: ['A216 WCB / A105', 'A182 F22/F91 (high-temp steam)', 'CF8M SS316'],
    materialsId: ['WCB / A105', 'Baja paduan uap suhu tinggi', 'SS316 CF8M'],
    standards: 'BS 1873 · API 602 · ASME B16.34',
    mechIntEn: 'Flanged or welded line-size tie-in with flow-direction arrow compliance',
    mechIntId: 'Koneksi flens atau las searah panah aliran',
    ctrlIntEn: 'Manual handwheel/gear; upgradable to linear electric or pneumatic actuation',
    ctrlIntId: 'Manual handwheel/gear atau opsi aktuator linear',
    tags: ['high-pressure', 'thermal-duty'],
    relatedProductIds: ['ind-pneumatic-control-valves', 'ind-gate-valves'],
    relatedSolutionIds: ['sys-heat-transfer-systems', 'sys-heating-thermal-systems'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-ball-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Ball Valves',
    nameId: 'Ball Valve',
    overviewEn:
      'Floating and trunnion-mounted quarter-turn ball valves delivering rapid bubble-tight shutoff, fire-safe integrity, and effortless actuation.',
    overviewId:
      'Ball valve seperempat putaran (floating & trunnion) untuk penutupan cepat yang rapat, desain fire-safe, dan integrasi aktuator yang ringkas.',
    principleEn:
      'A spherical ported ball rotates 90 degrees between resilient or metal seats to align or block the pipe bore cleanly.',
    principleId:
      'Bola berlubang berputar 90 derajat di antara dudukan lunak atau logam untuk membuka penuh atau menutup rapat aliran.',
    appsEn: ['Oil, gas & hydrocarbon process isolation', 'Skid battery-limit block & double-block-and-bleed (DBB)', 'Automated on/off & ESD quarter-turn actuation'],
    appsId: ['Isolasi fluida migas & proses kimia', 'Isolasi battery-limit skid & double-block-and-bleed', 'Otomasi on/off dan ESD seperempat putaran'],
    specs: [
      { labelEn: 'Bore & Seat', labelId: 'Bore & Dudukan', valEn: 'Full or reduced bore; PTFE/PEEK soft seat or metal-seated high-temp', valId: 'Full/reduced bore; seat PTFE/PEEK atau metal-seat suhu tinggi' },
    ],
    configsEn: ['1-pc/2-pc/3-pc floating ball', 'Trunnion-mounted high-pressure/large-bore', 'DBB / cryogenic / fire-safe designs'],
    configsId: ['Floating ball 2-piece / 3-piece', 'Trunnion-mounted untuk tekanan/ukuran besar', 'Tipe DBB, kriogenik & fire-safe'],
    materialsEn: ['A216 WCB / A105', 'A351 CF8M / Duplex', 'RTFE / Devlon / PEEK / Tungsten Carbide'],
    materialsId: ['WCB / A105', 'SS316 CF8M / Duplex', 'Seat RTFE / Devlon / PEEK / Metal'],
    standards: 'API 6D · API 608 · ISO 17292 · API 607 Fire-Safe',
    mechIntEn: 'ASME B16.5 flanges, ISO 5211 top mounting pad, anti-static & blowout-proof stem',
    mechIntId: 'Flens ASME B16.5, pad atas ISO 5211 untuk aktuator, stem anti-statis',
    ctrlIntEn: 'Lockable lever/gear or pneumatic/electric actuator with limit switches',
    ctrlIntId: 'Tuas/gear ber-gembok atau aktuator dengan switch buka/tutup',
    tags: ['high-pressure', 'safety-sil'],
    relatedProductIds: ['ind-isolation-shutdown-valves', 'ind-valve-actuators', 'ind-plug-valves'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-metering-skids'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-butterfly-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Butterfly Valves',
    nameId: 'Butterfly Valve',
    overviewEn:
      'Concentric rubber-lined, double-offset high-performance, and triple-offset metal-seated butterfly valves for compact, lightweight large-line isolation.',
    overviewId:
      'Butterfly valve konsentris, double-offset, dan triple-offset metal-seated yang ringan dan ringkas untuk pipa berdiameter menengah hingga besar.',
    principleEn:
      'A circular disc rotates 90 degrees around a perpendicular shaft inside the flow stream, minimizing face-to-face installation length and weight.',
    principleId:
      'Cakram (disc) berputar 90 derajat pada porosnya sehingga membutuhkan jarak pemasangan antar-flens yang jauh lebih pendek dan ringan.',
    appsEn: ['Cooling water, chilled water & intake headers', 'Air, blower & low-pressure gas ductwork', 'High-temp steam/oil isolation (triple-offset)'],
    appsId: ['Header cooling water, air pendingin & intake', 'Saluran udara blower & gas tekanan rendah', 'Isolasi uap/minyak suhu tinggi (triple-offset)'],
    specs: [
      { labelEn: 'Body Styles', labelId: 'Tipe Bodi', valEn: 'Wafer, lugged (dead-end rated), or double-flanged', valId: 'Tipe wafer, lugged (dead-end service), atau double-flanged' },
    ],
    configsEn: ['Concentric EPDM/NBR/PTFE lined', 'Double-offset PTFE/RPTFE high-performance', 'Triple-offset laminated metal seat'],
    configsId: ['Konsentris berlapis EPDM/NBR/PTFE', 'Double-offset berkinerja tinggi', 'Triple-offset metal-seat nol kebocoran'],
    materialsEn: ['Ductile Iron / WCB / CF8M body', 'SS316 / Al-Bronze / Duplex disc'],
    materialsId: ['Bodi Ductile Iron / WCB / SS316', 'Disc SS316 / Al-Bronze / Duplex'],
    standards: 'API 609 · EN 593 · ISO 5211 · API 607 (offset)',
    mechIntEn: 'Wafer/lug/double-flanged bolt pattern; verify disc swing clearance on adjacent flanges',
    mechIntId: 'Pola baut wafer/lug/flanged; verifikasi jarak ayun disc terhadap flens pipa',
    ctrlIntEn: 'Notched lever, worm gear handwheel, or quarter-turn pneumatic/electric actuator',
    ctrlIntId: 'Tuas bertakik, worm gear handwheel, atau aktuator seperempat putaran',
    tags: ['modulating-control'],
    relatedProductIds: ['ind-check-valves', 'ind-valve-actuators', 'ind-vertical-turbine-pumps'],
    relatedSolutionIds: ['sys-circulation-systems', 'sys-industrial-cooling', 'sys-automated-valve-systems'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-check-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Check Valves',
    nameId: 'Check Valve (Non-Return)',
    overviewEn:
      'Swing, dual-plate wafer, piston lift, and spring-assisted non-slam check valves preventing reverse flow and water hammer on pump and compressor discharges.',
    overviewId:
      'Check valve tipe swing, dual-plate, piston lift, dan silent non-slam untuk mencegah aliran balik dan water hammer pada keluaran pompa maupun kompresor.',
    principleEn:
      'Opens automatically under forward fluid velocity/pressure differential and closes rapidly upon flow reversal before negative momentum builds.',
    principleId:
      'Terbuka otomatis oleh tekanan aliran maju dan menutup seketika saat aliran berbalik sebelum terjadi lonjakan tekanan balik.',
    appsEn: ['Parallel pump discharge non-return protection', 'Compressor & blower reverse-spin prevention', 'Steam condensate & chemical backflow blocking'],
    appsId: ['Proteksi aliran balik pompa paralel', 'Mencegah putaran balik kompresor/blower', 'Mencegah arus balik jalur uap & injeksi kimia'],
    specs: [
      { labelEn: 'Surge Mitigation', labelId: 'Mitigasi Water Hammer', valEn: 'Spring-assisted axial/nozzle check options for fast-reversing pump systems', valId: 'Tersedia tipe axial/spring-assisted non-slam untuk mencegah water hammer' },
    ],
    configsEn: ['Bolted-cover swing check', 'Dual-plate wafer spring check', 'Axial nozzle non-slam / piston lift check'],
    configsId: ['Swing check tutup baut', 'Dual-plate wafer berpegas', 'Axial nozzle non-slam / piston lift check'],
    materialsEn: ['WCB / Ductile Iron', 'CF8M SS316 / Duplex', 'Stellite hardfaced disc/seat'],
    materialsId: ['WCB / Ductile Iron', 'SS316 CF8M / Duplex', 'Dudukan Stellite tahan benturan'],
    standards: 'API 594 · BS 1868 · API 6D · ASME B16.34',
    mechIntEn: 'Horizontal or vertical-upward flow orientation; install minimum straight run from pump flange',
    mechIntId: 'Pemasangan horizontal atau vertikal ke atas dengan jarak pipa lurus memadai dari flens pompa',
    ctrlIntEn: 'Self-actuated mechanical check; optional external counterweight/damper or position indicator',
    ctrlIntId: 'Bekerja mekanikal otomatis; opsional peredam hidrolik eksternal atau indikator posisi',
    tags: ['high-pressure'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-multistage-pumps', 'ind-gate-valves'],
    relatedSolutionIds: ['sys-pumping-systems', 'sys-pump-skids'],
    relatedService: 'maintenance-reliability',
  },
  {
    id: 'ind-plug-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Plug Valves',
    nameId: 'Plug Valve',
    overviewEn:
      'PTFE-sleeved and pressure-lubricated tapered/eccentric plug valves suited for dirty, viscous, slurry, and corrosive chemical isolation duties.',
    overviewId:
      'Plug valve tipe PTFE-sleeved maupun berpelumas untuk fluida kotor, kental, slurry, dan bahan kimia korosif dengan penutupan rapat.',
    principleEn:
      'A cylindrical or tapered plug rotates 90 degrees within a sleeved or lubricated body cavity, wiping seat surfaces clean on every stroke.',
    principleId:
      'Sumbat (plug) berputar 90 derajat di dalam sleeve PTFE atau rongga berpelumas sambil menyapu bersih permukaan dudukan setiap kali dioperasikan.',
    appsEn: ['Slurry, viscous oil & sticky resin lines', 'Corrosive acid/caustic manifolds', 'Multi-port flow diversion (3-way / 4-way)'],
    appsId: ['Jalur slurry, minyak berat & resin lengket', 'Manifold asam dan basa korosif', 'Pengalihan aliran multi-arah (3-way / 4-way)'],
    specs: [
      { labelEn: 'Dead-Space Control', labelId: 'Kebersihan Rongga', valEn: 'Cavity-free PTFE sleeve minimizes product trapping and polymerization', valId: 'Sleeve PTFE penuh meminimalkan rongga mati agar fluida tidak mengendap' },
    ],
    configsEn: ['Non-lubricated PTFE-sleeved', 'Pressure-balanced lubricated plug', 'Eccentric plug for sludge/slurry'],
    configsId: ['PTFE-sleeved bebas pelumas', 'Lubricated plug bertekanan tinggi', 'Eccentric plug untuk lumpur/slurry'],
    materialsEn: ['WCB / Ductile Iron', 'CF8M / Alloy 20 / PFA-lined', 'PTFE / FKM / Metal trim'],
    materialsId: ['WCB / Ductile Iron', 'SS316 / Alloy 20 / Lapis PFA', 'Trim PTFE / logam keras'],
    standards: 'API 599 · API 6D · ASME B16.34',
    mechIntEn: 'Flanged ends + ISO 5211 actuator pad; jacking screws for maintenance servicing',
    mechIntId: 'Ujung flens + pad ISO 5211 untuk aktuator',
    ctrlIntEn: 'Wrench/gear operator or high-torque scotch-yoke pneumatic/electric actuator',
    ctrlIntId: 'Tuas/gear manual atau aktuator torsi tinggi',
    tags: ['high-pressure'],
    relatedProductIds: ['ind-ball-valves', 'ind-pd-pumps', 'ind-valve-actuators'],
    relatedSolutionIds: ['sys-fluid-transfer', 'sys-automated-valve-systems'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-isolation-shutdown-valves',
    categoryId: 'industrial-valves',
    nameEn: 'Isolation & Shutdown Valves',
    nameId: 'Katup Isolasi & Emergency Shutdown (SDV/ESD)',
    overviewEn:
      'Complete SIL-capable actuated shutdown (SDV/ESD/BDV) valve assemblies combining fire-safe quarter-turn valves, spring-return actuators, and redundant solenoids.',
    overviewId:
      'Paket lengkap katup shutdown otomatis (SDV/ESD/BDV) bersertifikasi kapabilitas SIL dengan katup fire-safe, aktuator spring-return, dan solenoid.',
    principleEn:
      'Held open/closed by instrument air or hydraulic pressure and driven rapidly to its fail-safe position by mechanical springs upon SIS/ESD trip signal.',
    principleId:
      'Ditahan oleh udara instrumen atau hidrolik dan bergerak cepat ke posisi aman oleh pegas mekanis begitu menerima sinyal trip SIS/ESD.',
    appsEn: ['Oil & gas wellhead, separator & PRMS skid ESD', 'Tank farm emergency isolation & fire-zone sectionalizing', 'Hazardous chemical reactor feed trips'],
    appsId: ['Katup ESD pada skid migas, separator & PRMS', 'Isolasi darurat tangki timbun & zona api', 'Trip umpan reaktor bahan kimia berbahaya'],
    specs: [
      { labelEn: 'Safety Integrity', labelId: 'Integritas Keselamatan', valEn: 'Configurable for SIL-2 / SIL-3 SIS loops with Partial Stroke Testing (PST)', valId: 'Mendukung loop keselamatan SIL-2 / SIL-3 dan pengujian Partial Stroke (PST)' },
    ],
    configsEn: ['Fail-Close (FC) or Fail-Open (FO) spring-return', 'Redundant 1oo2 / 2oo3 solenoid manifold', 'Partial-stroke test (PST) controller option'],
    configsId: ['Fail-Close (FC) atau Fail-Open (FO) spring-return', 'Manifold solenoid redundan', 'Opsi kontroler Partial Stroke Test (PST)'],
    materialsEn: ['Fire-safe API 607 trunnion ball / triple-offset butterfly / slab gate', 'SS316 tubing & accessories'],
    materialsId: ['Katup fire-safe API 607 (ball/triple-offset)', 'Tubing & aksesori SS316'],
    standards: 'IEC 61508 (SIL) · API 607 · API 6D · ISO 12490',
    mechIntEn: 'Battery-limit flanges, nitrogen/air backup accumulator bottle (where required), tubing panel',
    mechIntId: 'Flens batas skid, tangki cadangan udara/N2 (jika disyaratkan) & panel tubing',
    ctrlIntEn: '24 VDC fail-safe NAMUR solenoid, SIL limit switch box (ZSO/ZSC), optional HART PST diagnostics',
    ctrlIntId: 'Solenoid 24 VDC fail-safe, switch posisi ZSO/ZSC & diagnostik HART PST',
    tags: ['safety-sil', 'high-pressure'],
    relatedProductIds: ['ind-ball-valves', 'ind-valve-actuators', 'ind-psv'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-metering-skids', 'sys-process-control'],
    relatedService: 'engineering-solutions',
  },

  // =========================================================================
  // 5. CONTROL VALVES & ACTUATION (5)
  // =========================================================================
  {
    id: 'ind-pneumatic-control-valves',
    categoryId: 'control-valves',
    nameEn: 'Pneumatic Control Valves',
    nameId: 'Pneumatic Control Valve',
    overviewEn:
      'Air-operated modulating globe, rotary V-ball, and eccentric-plug control valves engineered for responsive closed-loop flow, pressure, level, and temperature control.',
    overviewId:
      'Control valve berpenggerak pneumatik tipe globe, V-ball, dan eccentric-plug untuk pengaturan otomatis aliran, tekanan, level, dan temperatur.',
    principleEn:
      'A digital or analog positioner modulates instrument air pressure against a spring-diaphragm or piston actuator to hold valve plug travel proportional to the 4–20 mA setpoint.',
    principleId:
      'Positioner mengatur tekanan udara ke aktuator diafragma/piston untuk menempatkan posisi plug katup secara presisi sesuai sinyal 4–20 mA.',
    appsEn: ['Boiler feedwater, steam letdown & desuperheating', 'Separator level & pressure regulation skids', 'Chemical blending & cooling water flow loops'],
    appsId: ['Kontrol air umpan boiler & penurunan tekanan uap', 'Kontrol level/tekanan separator & skid proses', 'Loop kendali aliran kimia dan cooling water'],
    specs: [
      { labelEn: 'Sizing Basis', labelId: 'Perhitungan Sizing', valEn: 'Cv, choking/cavitation (FL/xt), noise (dBA) & trim selection per IEC 60534', valId: 'Cv, cek kavitasi/choking (FL/xt), kebisingan & pemilihan trim sesuai IEC 60534' },
    ],
    configsEn: ['Single-seat balanced/unbalanced globe', 'Multi-stage anti-cavitation & low-noise trim', 'Segmented V-ball / eccentric rotary plug'],
    configsId: ['Globe single-seat balanced/unbalanced', 'Trim multi-tahap anti-kavitasi & low-noise', 'Rotary V-ball / eccentric plug'],
    materialsEn: ['WCB / WC6 / WC9 / CF8M body', '316SS / 17-4PH / Stellite / Tungsten Carbide trim'],
    materialsId: ['Bodi WCB / baja paduan / SS316', 'Trim SS316 / 17-4PH / Stellite / Carbide'],
    standards: 'IEC 60534 · ANSI/ISA-75.01 · ANSI/FCI 70-2 (Class IV–VI)',
    mechIntEn: 'Flanged/butt-weld body, air filter regulator (AFR), SS316 instrument tubing',
    mechIntId: 'Bodi berflens/las, air filter regulator (AFR) & tubing instrumen SS316',
    ctrlIntEn: '4–20 mA + HART / Fieldbus digital positioner, position feedback & fail-action lockup',
    ctrlIntId: 'Positioner digital 4–20 mA HART / Fieldbus, umpan balik posisi & aksi fail-safe',
    tags: ['modulating-control', 'high-pressure'],
    relatedProductIds: ['ind-positioners', 'ind-valve-actuators', 'ind-pressure-instruments', 'ind-flow-instruments'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-process-control', 'sys-heat-transfer-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'control_valve',
  },
  {
    id: 'ind-electric-control-valves',
    categoryId: 'control-valves',
    nameEn: 'Electric Control Valves',
    nameId: 'Electric Control Valve',
    overviewEn:
      'Motorized modulating control valves eliminating instrument air requirements for remote utility skids, water treatment stations, and electrically driven loops.',
    overviewId:
      'Control valve berpenggerak motor listrik untuk modulasi presisi tanpa memerlukan suplai udara instrumen, ideal untuk area utilitas dan lokasi terpencil.',
    principleEn:
      'A reversing electric motor drives a precision gear train or ball-screw stem with integrated electronic positioning from 4–20 mA or Modbus commands.',
    principleId:
      'Motor listrik menggerakkan transmisi ulir/gear presisi dengan kontrol posisi elektronik dari sinyal 4–20 mA atau Modbus.',
    appsEn: ['Water distribution, pump bypass & HVAC skids without instrument air', 'Remote wellhead/pipeline flow throttling', 'Slow-stroke surge-free valve modulation'],
    appsId: ['Jaringan air & utilitas tanpa udara instrumen', 'Pengaturan aliran lokasi terpencil / wellhead', 'Modulasi bukaan lambat untuk mencegah lonjakan tekanan'],
    specs: [
      { labelEn: 'Power & Duty', labelId: 'Daya & Duty', valEn: '24 VDC / 230 VAC / 380–415 VAC; continuous S4 modulating duty class', valId: '24 VDC / 230 VAC / 3-fasa; kelas motor khusus modulasi kontinu (S4)' },
    ],
    configsEn: ['Linear electric globe valve', 'Quarter-turn electric V-ball/butterfly', 'Battery/supercapacitor fail-safe return option'],
    configsId: ['Globe valve aktuator listrik linear', 'V-ball / butterfly aktuator elektrik', 'Opsi baterai cadangan untuk posisi fail-safe'],
    materialsEn: ['WCB / CF8M / Ductile Iron valve body', 'IP67 / IP68 / Ex d weatherproof actuator housing'],
    materialsId: ['Bodi WCB / SS316 / Ductile Iron', 'Rumah aktuator IP67 / IP68 / Ex d'],
    standards: 'IEC 60534 · EN 15714-2 · IP67/IP68',
    mechIntEn: 'Flanged valve body, ISO 5210 / 5211 actuator interface, manual handwheel override',
    mechIntId: 'Bodi berflens, kopling ISO 5210 / 5211, dan handwheel darurat manual',
    ctrlIntEn: '4–20 mA input/feedback, Modbus RTU/TCP, Profibus DP & local LCD diagnostic panel',
    ctrlIntId: 'Sinyal 4–20 mA, Modbus RTU/TCP, Profibus DP & layar diagnostik lokal',
    tags: ['modulating-control'],
    relatedProductIds: ['ind-pneumatic-control-valves', 'ind-valve-actuators', 'ind-process-transmitters'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-instrumentation-control'],
    relatedService: 'iiot-digitalization',
    calculatorType: 'control_valve',
  },
  {
    id: 'ind-hydraulic-actuated-valves',
    categoryId: 'control-valves',
    nameEn: 'Hydraulic Actuated Valves',
    nameId: 'Valve Aktuator Hidrolik',
    overviewEn:
      'High-thrust electro-hydraulic and gas-over-oil actuated valves built for high-pressure large-bore pipelines, turbine isolation, and heavy-duty process loops.',
    overviewId:
      'Katup beraktuator hidrolik / elektro-hidrolik berdaya dorong tinggi untuk pipa berdiameter besar bertekanan tinggi dan isolasi kritis.',
    principleEn:
      'Pressurized hydraulic fluid acts on a piston cylinder—either from a central HPU or compact self-contained electro-hydraulic unit—delivering high stem force and tight stroke speed control.',
    principleId:
      'Fluida hidrolik bertekanan mendorong silinder piston dari HPU terpusat maupun unit mandiri untuk menghasilkan torsi/gaya sangat tinggi.',
    appsEn: ['High-pressure oil/gas pipeline ESDV & HIPPS', 'Large-diameter pump discharge / cooling intake control', 'Severe-service steam & refinery isolating valves'],
    appsId: ['Katup ESD/HIPPS pipa migas bertekanan tinggi', 'Kontrol keluaran pompa berdiameter besar', 'Aplikasi torsi tinggi di pembangkit & kilang'],
    specs: [
      { labelEn: 'Hydraulic Supply', labelId: 'Suplai Hidrolik', valEn: 'Self-contained spring-return EH actuator or centralized skid HPU', valId: 'Unit elektro-hidrolik mandiri atau terhubung ke HPU terpusat' },
    ],
    configsEn: ['Self-contained electro-hydraulic (fail-safe spring)', 'Central HPU + nitrogen accumulator bank', 'Controlled variable closing speed (anti-surge)'],
    configsId: ['Elektro-hidrolik mandiri (fail-safe spring)', 'HPU terpusat + bank akumulator N2', 'Pengaturan kecepatan tutup dua tahap (anti-surge)'],
    materialsEn: ['Forged steel / SS cylinder & manifold', 'Hard-chrome piston rod & Viton seals'],
    materialsId: ['Silinder & manifold baja tempa / SS', 'Batang piston hard-chrome'],
    standards: 'API 6D · ISO 12490 · IEC 61508 (where SIL-rated)',
    mechIntEn: 'Hydraulic supply/return JIC/NPT manifold, manual hydraulic hand-pump override',
    mechIntId: 'Manifold hidrolik JIC/NPT dan pompa tangan manual darurat',
    ctrlIntEn: '24 VDC trip solenoids, hydraulic pressure switches, 4–20 mA servo proportional option',
    ctrlIntId: 'Solenoid trip 24 VDC, sakelar tekanan oli & opsi servo proporsional 4–20 mA',
    tags: ['high-pressure', 'safety-sil'],
    relatedProductIds: ['ind-isolation-shutdown-valves', 'ind-valve-actuators', 'ind-lubrication-systems'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-custom-skids'],
    relatedService: 'engineering-solutions',
  },
  {
    id: 'ind-valve-actuators',
    categoryId: 'control-valves',
    nameEn: 'Valve Actuators & Accessories',
    nameId: 'Aktuator Valve & Aksesori Otomasi',
    overviewEn:
      'Pneumatic rack-and-pinion, scotch-yoke, spring-diaphragm, and electric actuators paired with NAMUR solenoids, limit switch boxes, air filter regulators, and boosters.',
    overviewId:
      'Aktuator katup pneumatik (rack-and-pinion, scotch-yoke, diafragma) dan elektrik lengkap dengan solenoid NAMUR, limit switch box, filter regulator, dan volume booster.',
    principleEn:
      'Converts pneumatic air pressure or electrical power into controlled linear thrust or quarter-turn rotary torque matched to valve breakaway torque with safety margin.',
    principleId:
      'Mengubah tekanan udara atau daya listrik menjadi gaya linear atau torsi putar yang melebihi torsi buka/tutup katup dengan faktor keamanan memadai.',
    appsEn: ['Automating manual ball, butterfly & plug valves', 'Retrofitting brownfield plant valves to PLC/DCS', 'Fast-acting ESD & modulating actuator hook-ups'],
    appsId: ['Otomasi katup manual (ball, butterfly, plug)', 'Retrofit katup pabrik eksisting ke sistem PLC/DCS', 'Rangkaian hook-up aktuator ESD dan modulasi'],
    specs: [
      { labelEn: 'Torque Sizing', labelId: 'Basis Pemilihan Torsi', valEn: 'Sized with safety factor over valve maximum differential breakaway torque at min air supply', valId: 'Dihitung dengan faktor aman terhadap torsi puncak katup pada tekanan udara minimum' },
    ],
    configsEn: ['Double-acting or spring-return pneumatic', 'Quarter-turn & multi-turn electric', 'Complete hook-up kit: AFR, SOV, quick-exhaust, limit box'],
    configsId: ['Pneumatik double-acting atau spring-return', 'Elektrik quarter-turn & multi-turn', 'Paket aksesori: AFR, solenoid, quick exhaust, switch box'],
    materialsEn: ['Hard-anodized aluminum / ductile iron / SS316 housing', 'SS316 mounting bracket & coupling'],
    materialsId: ['Bodi aluminium anodized / ductile iron / SS316', 'Bracket dan kopling SS316'],
    standards: 'ISO 5211 · NAMUR VDI/VDE 3845 · SIL-2/3 accessories',
    mechIntEn: 'ISO 5211 flange & star/key drive adapter, 1/4" NPT / NAMUR air ports',
    mechIntId: 'Flens standar ISO 5211 & antarmuka pneumatik NAMUR',
    ctrlIntEn: '24 VDC / 110–230 VAC NAMUR solenoid, mechanical/inductive SPDT/NAMUR limit switches',
    ctrlIntId: 'Solenoid 24 VDC/AC NAMUR, limit switch mekanik/induktif ZSO/ZSC',
    tags: ['modulating-control', 'safety-sil'],
    relatedProductIds: ['ind-positioners', 'ind-ball-valves', 'ind-butterfly-valves'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-instrumentation-control'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-positioners',
    categoryId: 'control-valves',
    nameEn: 'Positioners',
    nameId: 'Valve Positioner (Digital / Smart & Elektro-Pneumatik)',
    overviewEn:
      'Microprocessor-based HART/Fieldbus smart valve positioners providing fast step response, auto-calibration, and continuous valve-health diagnostics.',
    overviewId:
      'Smart digital valve positioner berbasis HART/Fieldbus untuk respons langkah cepat, kalibrasi otomatis, dan diagnostik kesehatan katup secara kontinu.',
    principleEn:
      'Compares the electronic control signal against a non-contact stem/shaft feedback sensor and modulates pneumatic pilot piezo/spool output to eliminate deadband.',
    principleId:
      'Membandingkan sinyal kontrol dengan sensor umpan balik posisi katup dan mengatur tekanan udara aktuator untuk menghilangkan deadband serta histeresis.',
    appsEn: ['High-precision modulating globe & V-ball loops', 'Diagnostic monitoring of valve packing friction & air leaks', 'Hazardous area smart valve commissioning'],
    appsId: ['Loop modulasi presisi pada globe & V-ball valve', 'Pemantauan gesekan packing, stick-slip & kebocoran udara', 'Komisioning katup cerdas di area berbahaya'],
    specs: [
      { labelEn: 'Protocols & Safety', labelId: 'Protokol & Keamanan', valEn: '4–20 mA + HART 7, Foundation Fieldbus, Profibus PA; Intrinsically Safe / Ex d', valId: '4–20 mA + HART 7, Foundation Fieldbus, Profibus PA; opsi Ex ia / Ex d' },
    ],
    configsEn: ['Linear or rotary mounting kit', 'Single-acting or double-acting output', 'PST (Partial Stroke Test) firmware option'],
    configsId: ['Kit pemasangan linear atau rotary', 'Keluaran single-acting atau double-acting', 'Opsi firmware Partial Stroke Test (PST)'],
    materialsEn: ['Aluminum anodized / SS316L enclosure (IP66/NEMA 4X)'],
    materialsId: ['Enclosure aluminium / SS316L tahan korosi (IP66)'],
    standards: 'NAMUR NE 107 diagnostics · HART 7 · ATEX / IECEx',
    mechIntEn: 'NAMUR / IEC 60534-6 mounting bracket, 1/4" NPT gauge ports & SS316 pressure gauges',
    mechIntId: 'Bracket NAMUR / IEC 60534-6 & port manometer suplai/keluaran',
    ctrlIntEn: '4–20 mA HART loop-powered, optional 4–20 mA position transmitter & limit-switch module',
    ctrlIntId: 'Loop 4–20 mA HART, opsional output retransmisi posisi 4–20 mA & modul switch',
    tags: ['modulating-control', 'smart-iiot'],
    relatedProductIds: ['ind-pneumatic-control-valves', 'ind-valve-actuators', 'ind-smart-field-instruments'],
    relatedSolutionIds: ['sys-automated-valve-systems', 'sys-process-control', 'sys-digital-iiot-systems'],
    relatedService: 'iiot-digitalization',
  },

  // =========================================================================
  // 6. PRESSURE SAFETY & PROTECTION (4)
  // =========================================================================
  {
    id: 'ind-psv',
    categoryId: 'pressure-safety',
    nameEn: 'Pressure Safety Valves (PSV)',
    nameId: 'Pressure Safety Valve (PSV)',
    overviewEn:
      'ASME/API spring-loaded conventional, balanced-bellows, and pilot-operated pressure safety valves protecting vessels, boilers, and piping against overpressure.',
    overviewId:
      'Pressure Safety Valve (PSV) standar ASME/API tipe konvensional, balanced-bellows, dan pilot-operated untuk melindungi bejana tekan, boiler, dan pipa dari tekanan berlebih.',
    principleEn:
      'Remains tightly seated below set pressure and pops open rapidly upon overpressure to discharge compressible gas, steam, or vapor at certified relieving capacity.',
    principleId:
      'Menutup rapat di bawah set pressure lalu membuka cepat (pop action) saat tekanan melampaui batas aman untuk membuang uap atau gas sesuai kapasitas terukur.',
    appsEn: ['ASME pressure vessels, scrubbers & steam headers', 'Gas compressor stages & PRMS skid protection', 'Thermal expansion & fire-case vessel relief'],
    appsId: ['Bejana tekan ASME, scrubber & header uap', 'Proteksi tahap kompresor & skid PRMS gas', 'Pelepasan darurat skenario kebakaran atau blocked outlet'],
    specs: [
      { labelEn: 'Orifice & Sizing', labelId: 'Sizing & Orifice', valEn: 'API 526 letter orifices (D–T) sized per API 520 set pressure & backpressure', valId: 'Ukuran orifice API 526 (D–T) dihitung per API 520 sesuai set pressure & backpressure' },
    ],
    configsEn: ['Conventional direct spring', 'Balanced bellows (variable backpressure)', 'Pilot-operated (PORV) for tight margin to MAWP'],
    configsId: ['Konvensional pegas langsung', 'Balanced bellows (tahan backpressure bervariasi)', 'Pilot-operated (PORV) untuk margin dekat MAWP'],
    materialsEn: ['WCB / WCC / CF8M / Alloy body', 'SS316 / Monel / Inconel trim & soft O-ring / Stellite seat'],
    materialsId: ['Bodi WCB / SS316 / baja paduan', 'Trim SS316 / Inconel dengan seat logam atau O-ring'],
    standards: 'API 520 · API 526 · API 527 · ASME Sec. VIII UV/V',
    mechIntEn: 'Vertical inlet flange, oversized outlet tailpipe to flare/closed drain/safe vent + drain weep hole',
    mechIntId: 'Flens inlet vertikal, pipa buang lebih besar menuju flare/vent aman & lubang drain kondensat',
    ctrlIntEn: 'Mechanical self-acting protection; optional proximity lift indicator or acoustic sensor',
    ctrlIntId: 'Proteksi mekanikal mandiri; opsional sensor lift atau monitor akustik kebocoran',
    tags: ['safety-sil', 'high-pressure'],
    relatedProductIds: ['ind-prv', 'ind-rupture-discs', 'ind-pd-pumps'],
    relatedSolutionIds: ['sys-compressor-skids', 'sys-metering-skids', 'sys-utility-skids'],
    relatedService: 'technical-assistant',
    calculatorType: 'psv_relief',
  },
  {
    id: 'ind-prv',
    categoryId: 'pressure-safety',
    nameEn: 'Pressure Relief Valves (PRV)',
    nameId: 'Pressure Relief Valve (PRV) — Cairan & Termal',
    overviewEn:
      'Proportional-opening liquid relief and thermal-expansion relief valves engineered for positive displacement pumps, blocked-in piping, and hydraulic circuits.',
    overviewId:
      'Katup pelepas tekanan proporsional untuk fluida cair dan ekspansi termal pada pompa positive displacement, jalur pipa tertutup, dan sirkuit hidrolik.',
    principleEn:
      'Modulates open in proportion to pressure rise above setpoint for incompressible liquid services, preventing hydraulic shock and seal blowout.',
    principleId:
      'Membuka secara proporsional terhadap kenaikan tekanan fluida cair untuk mencegah hentakan hidrolik dan kerusakan seal maupun pipa.',
    appsEn: ['Chemical dosing & PD pump discharge protection', 'Blocked liquid line thermal expansion relief', 'Lube-oil & hydraulic power unit relief'],
    appsId: ['Proteksi keluaran pompa dosing & pompa PD', 'Proteksi ekspansi termal pada pipa cairan tertutup', 'Sirkuit pelumasan dan sistem hidrolik'],
    specs: [
      { labelEn: 'Accumulation', labelId: 'Akumulasi Tekanan', valEn: 'Configured per ASME liquid relief accumulation & blowdown limits', valId: 'Disesuaikan batas akumulasi tekanan fluida cair standar ASME/API 520' },
    ],
    configsEn: ['Threaded or flanged liquid relief', 'Backpressure/anti-siphon valve pairing for dosing skids', 'Sealed cap or test-lever options'],
    configsId: ['Koneksi ulir atau flens', 'Pasangan backpressure/anti-siphon untuk skid dosing', 'Tutup segel atau tuas uji manual'],
    materialsEn: ['SS316 / Brass / Carbon Steel', 'PVC / PVDF / PTFE (chemical dosing)'],
    materialsId: ['SS316 / Kuningan / Baja Karbon', 'PVC / PVDF / PTFE untuk bahan kimia'],
    standards: 'API 520 · ASME Sec. VIII · API 675 (dosing)',
    mechIntEn: 'Suction-return recycle piping or closed drain header tie-in on PD pump skids',
    mechIntId: 'Pipa pengembalian ke tangki hisap atau drain tertutup pada skid pompa',
    ctrlIntEn: 'Optional pressure transmitter upstream/downstream to detect relief lifting',
    ctrlIntId: 'Opsional transmitter tekanan untuk mendeteksi aktivasi relief',
    tags: ['safety-sil', 'high-pressure'],
    relatedProductIds: ['ind-psv', 'ind-chemical-dosing-pumps', 'ind-pd-pumps'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-pump-skids'],
    relatedService: 'technical-assistant',
    calculatorType: 'psv_relief',
  },
  {
    id: 'ind-rupture-discs',
    categoryId: 'pressure-safety',
    nameEn: 'Rupture Discs',
    nameId: 'Rupture Disc (Bursting Disc)',
    overviewEn:
      'Non-reclosing forward-acting, reverse-acting, and graphite bursting discs providing instantaneous full-bore relief or corrosion isolation ahead of PSVs.',
    overviewId:
      'Rupture disc non-reclosing untuk pelepasan tekanan sangat cepat atau dipasang di bawah PSV guna melindungi PSV dari fluida korosif maupun penyumbatan.',
    principleEn:
      'A calibrated metallic or graphite membrane bursts cleanly at a precisely engineered differential pressure, opening an unrestricted relief path in milliseconds.',
    principleId:
      'Membran logam atau grafit terkalibrasi pecah pada tekanan diferensial tertentu untuk membuka jalur pelepasan penuh dalam hitungan milidetik.',
    appsEn: ['Upstream PSV isolation against viscous/corrosive media', 'Rapid exothermic reactor or vessel overpressure protection', 'Low-pressure dust explosion or vacuum protection'],
    appsId: ['Proteksi korosi dan penyumbatan di bawah PSV', 'Proteksi reaktor dari lonjakan tekanan sangat cepat', 'Proteksi tangki bertekanan rendah & vakum'],
    specs: [
      { labelEn: 'Combination Rule', labelId: 'Kombinasi PSV', valEn: 'Requires tell-tale gauge & free-vent between disc and PSV inlet per ASME code', valId: 'Wajib dipasang manometer/tell-tale vent antara disc dan inlet PSV sesuai kode ASME' },
    ],
    configsEn: ['Reverse-acting scored metal disc', 'Tension-loaded pre-bulged disc', 'Graphite / PTFE-lined low-pressure disc'],
    configsId: ['Metal disc reverse-acting non-fragmenting', 'Disc tension-loaded', 'Grafit / berlapis PTFE tahan korosi'],
    materialsEn: ['SS316L / Inconel 600 / Hastelloy C-276 / Nickel / Tantalum / Graphite'],
    materialsId: ['SS316L / Inconel / Hastelloy / Nikel / Grafit'],
    standards: 'ASME Sec. VIII (UD) · ISO 4126-2 · API 520',
    mechIntEn: 'Pre-torqued safety holder sandwiched between ASME B16.5 flanges with tell-tale port',
    mechIntId: 'Holder terpasang di antara flens ASME B16.5 lengkap dengan port tell-tale indikator',
    ctrlIntEn: 'Integrated burst-detection membrane sensor wired to PLC/SIS alarm input',
    ctrlIntId: 'Sensor indikator pecah terintegrasi yang terhubung ke input alarm PLC/SIS',
    tags: ['safety-sil'],
    relatedProductIds: ['ind-psv', 'ind-pressure-protection-devices', 'ind-pressure-instruments'],
    relatedSolutionIds: ['sys-custom-skids', 'sys-process-control'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-pressure-protection-devices',
    categoryId: 'pressure-safety',
    nameEn: 'Pressure Protection Devices',
    nameId: 'Perangkat Proteksi Tekanan & Tangki',
    overviewEn:
      'Pressure/vacuum breather vents, flame arresters, backpressure regulators, pulsation dampeners, and interlocked PSV changeover manifolds.',
    overviewId:
      'Breather vent tekanan/vakum tangki, flame arrester, backpressure regulator, pulsation dampener, serta manifold changeover PSV ber-interlock.',
    principleEn:
      'Stabilizes operating pressure boundaries, prevents atmospheric tank collapse/overpressure, arrests flame propagation, and isolates dual PSVs safely during calibration.',
    principleId:
      'Menjaga batas tekanan tangki agar tidak kempis/meledak, menahan rambatan nyala api, dan memungkinkan kalibrasi PSV bergantian secara aman.',
    appsEn: ['Chemical & hydrocarbon storage tank venting', 'Dual-PSV redundant changeover manifolds on skids', 'Dosing skid pulsation dampening & backpressure control'],
    appsId: ['Venting tangki penyimpanan kimia & hidrokarbon', 'Manifold dual-PSV redundan di atas skid', 'Redaman pulsasi & backpressure pada skid dosing'],
    specs: [
      { labelEn: 'Device Scope', labelId: 'Cakupan Perangkat', valEn: 'API 2000 breather sizing, explosion group flame arresting & mechanical key-interlocks', valId: 'Sizing breather API 2000, grup gas flame arrester & kunci interlock mekanik' },
    ],
    configsEn: ['Weight/spring-loaded P/V breather & emergency hatch', 'End-of-line & inline deflagration/detonation flame arresters', '3-way dual-PSV changeover valve'],
    configsId: ['Breather P/V tangki & emergency hatch', 'Flame arrester tipe end-of-line & inline', 'Manifold 3-way dual-PSV changeover'],
    materialsEn: ['Aluminum / Carbon Steel / SS316L / PTFE', 'Crimped stainless ribbon arrester elements'],
    materialsId: ['Aluminium / Baja Karbon / SS316L', 'Elemen flame arrester stainless steel'],
    standards: 'API 2000 · ISO 16852 (Flame Arresters) · ASME Sec. VIII',
    mechIntEn: 'Storage tank roof nozzles, skid PSV dual headers, or PD discharge pulsation branches',
    mechIntId: 'Nozzle atap tangki, header PSV ganda pada skid, atau cabang pipa pompa dosing',
    ctrlIntEn: 'Optional breather proximity/temperature switches & flame-arrester ΔP monitoring',
    ctrlIntId: 'Opsional switch posisi vent & monitoring suhu/ΔP pada flame arrester',
    tags: ['safety-sil'],
    relatedProductIds: ['ind-psv', 'ind-rupture-discs', 'ind-chemical-dosing-pumps'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-utility-skids'],
    relatedService: 'technical-assistant',
  },

  // =========================================================================
  // 7. PROCESS INSTRUMENTATION (6)
  // =========================================================================
  {
    id: 'ind-pressure-instruments',
    categoryId: 'process-instrumentation',
    nameEn: 'Pressure Instruments',
    nameId: 'Instrumen Pengukur Tekanan (Pressure Instruments)',
    overviewEn:
      'Process pressure gauges, differential pressure gauges, diaphragm seals, pressure switches, and 2/3/5-valve instrument manifolds.',
    overviewId:
      'Pressure gauge proses, differential pressure gauge, diaphragm seal, sakelar tekanan (pressure switch), dan manifold instrumen 2/3/5-valve.',
    principleEn:
      'Senses static or differential fluid pressure via Bourdon tube, diaphragm, or piezoresistive cell to display local pressure or trigger alarm/trip contacts.',
    principleId:
      'Mengukur tekanan statis maupun diferensial melalui elemen Bourdon, diafragma, atau sel piezoresistif untuk indikasi lokal dan pemicu kontak alarm.',
    appsEn: ['Pump suction/discharge local monitoring', 'Filter & strainer differential pressure (ΔP) indication', 'Skid safety trip switches & corrosive diaphragm isolation'],
    appsId: ['Pemantauan lokal tekanan hisap/tekan pompa', 'Indikasi beda tekanan (ΔP) kotor pada filter/strainer', 'Sakelar trip tekanan & isolasi fluida korosif'],
    specs: [
      { labelEn: 'Protection & Fill', labelId: 'Proteksi & Pengisian', valEn: 'Liquid-filled (glycerin/silicone) for pulsation; snubbers & syphons for steam', valId: 'Berisi cairan peredam getaran; tersedia snubber dan coil syphon untuk uap' },
    ],
    configsEn: ['All-SS Bourdon/diaphragm gauges', 'Differential ΔP piston/bellows gauges', 'Chemical diaphragm seals & 2/3/5-valve manifolds'],
    configsId: ['Gauge SS316 standar industri', 'Differential pressure gauge ΔP', 'Diaphragm seal kimia & manifold 2/3/5-valve'],
    materialsEn: ['SS316 / Monel / Hastelloy wetted parts', 'Shatterproof safety-pattern glass'],
    materialsId: ['Bagian terbasahi SS316 / Monel / Hastelloy', 'Kaca pengaman tahan pecah'],
    standards: 'EN 837-1 · ASME B40.100 · ATEX (switches)',
    mechIntEn: '1/2" NPT/BSP root valve, siphon/snubber & capillary seal flush flange',
    mechIntId: 'Root valve 1/2" NPT/BSP, syphon uap atau flens diaphragm seal',
    ctrlIntEn: 'Local visual scale or SPDT/DPDT microswitch contacts for hardwired PLC trips',
    ctrlIntId: 'Pembacaan visual lokal atau kontak sakelar SPDT/DPDT untuk interlock PLC',
    tags: ['high-pressure'],
    relatedProductIds: ['ind-process-transmitters', 'ind-strainers', 'ind-pressure-monitoring-sensors'],
    relatedSolutionIds: ['sys-instrumentation-control', 'sys-filtration-skids'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-temperature-instruments',
    categoryId: 'process-instrumentation',
    nameEn: 'Temperature Instruments',
    nameId: 'Instrumen Pengukur Temperatur',
    overviewEn:
      'Pt100 RTD assemblies, industrial thermocouples, bimetallic thermometers, and barstock thermowells engineered per wake-frequency calculations.',
    overviewId:
      'Rakitan sensor RTD Pt100, termokopel industri, termometer bimetal, dan thermowell barstock yang dihitung aman terhadap getaran aliran (wake frequency).',
    principleEn:
      'Measures fluid or equipment metal temperature via electrical resistance variation (RTD) or Seebeck voltage (thermocouple) inside a pressure-retaining thermowell.',
    principleId:
      'Mengukur suhu fluida atau logam melalui perubahan hambatan listrik (RTD) atau tegangan termolistrik di dalam pelindung thermowell.',
    appsEn: ['Heat exchanger inlet/outlet & steam line temperature', 'Pump/motor bearing & stator temperature monitoring', 'Reactor & thermal conditioning loops'],
    appsId: ['Temperatur masuk/keluar heat exchanger & pipa uap', 'Pemantauan suhu bearing & lilitan motor/pompa', 'Loop kendali reaktor & pemanasan proses'],
    specs: [
      { labelEn: 'Thermowell Integrity', labelId: 'Integritas Thermowell', valEn: 'Drilled solid barstock thermowells sized against ASME PTC 19.3 TW wake frequency', valId: 'Thermowell solid barstock dengan verifikasi perhitungan kekuatan aliran ASME PTC 19.3 TW' },
    ],
    configsEn: ['3-wire / 4-wire Simplex or Duplex Pt100 RTD', 'Type K / J / N / S Thermocouples', 'Threaded, flanged, or socket-weld barstock thermowells'],
    configsId: ['RTD Pt100 3-kawat / 4-kawat simplex/duplex', 'Termokopel Tipe K / J / N', 'Thermowell ulir, flens, atau las'],
    materialsEn: ['SS316 / SS310 / Inconel 600 / Titanium thermowells'],
    materialsId: ['Thermowell SS316 / Inconel 600 / Titanium'],
    standards: 'IEC 60751 · ASME PTC 19.3 TW · ATEX / IECEx',
    mechIntEn: 'Flanged/threaded pipe nozzle or M6/M8 bearing housing spring-loaded probe',
    mechIntId: 'Nozzle pipa flens/ulir atau probe pegas ke rumah bearing',
    ctrlIntEn: 'Direct 3/4-wire RTD input or head-mounted 4–20 mA + HART temperature transmitter',
    ctrlIntId: 'Kabel langsung 3/4-wire RTD atau transmitter kepala 4–20 mA + HART',
    tags: ['thermal-duty', 'modulating-control'],
    relatedProductIds: ['ind-process-transmitters', 'ind-shell-tube-he', 'ind-temperature-monitoring-sensors'],
    relatedSolutionIds: ['sys-heat-transfer-systems', 'sys-process-control', 'sys-instrumentation-control'],
    relatedService: 'technical-assistant',
  },
  {
    id: 'ind-flow-instruments',
    categoryId: 'process-instrumentation',
    nameEn: 'Flow Instruments',
    nameId: 'Instrumen Pengukur Aliran (Flowmeters)',
    overviewEn:
      'Coriolis mass, electromagnetic, vortex shedding, ultrasonic, and DP orifice flowmeters covering clean utilities, slurries, steam, and custody transfer.',
    overviewId:
      'Flowmeter Coriolis mass, elektromagnetik, vortex, ultrasonik, dan DP orifice untuk air, bahan kimia, uap, gas, slurry, hingga metering kustodi.',
    principleEn:
      'Derives volumetric or true mass flow rate via Coriolis tube phase shift, Faraday electromagnetic induction, Karman vortex frequency, or differential pressure.',
    principleId:
      'Mengukur laju alir volumetrik atau massa melalui pergeseran fase pipa Coriolis, induksi elektromagnetik, frekuensi pusaran vortex, atau beda tekanan.',
    appsEn: ['Chemical dosing & mass-balance metering skids', 'Water, wastewater & conductive slurry flow', 'Steam, compressed air & natural gas metering'],
    appsId: ['Skid dosing kimia & metering neraca massa', 'Aliran air proses, limbah & slurry konduktif', 'Pengukuran aliran uap, udara tekan & gas'],
    specs: [
      { labelEn: 'Installation Rule', labelId: 'Syarat Pemasangan', valEn: 'Engineered to straight-run pipe requirements on compact skids', valId: 'Memperhatikan syarat panjang pipa lurus hulu/hilir pada rancangan skid' },
    ],
    configsEn: ['Coriolis mass + density meter', 'Electromagnetic (Magmeter) PTFE/PFA/rubber lined', 'Vortex with integrated P/T mass compensation & DP orifice'],
    configsId: ['Coriolis mass & densitas', 'Elektromagnetik (Magmeter) berlapis PTFE/karet', 'Vortex terkompensasi P/T & pelat orifice DP'],
    materialsEn: ['SS316L / Hastelloy / Titanium tubes', 'PTFE / PFA / Ceramic liners'],
    materialsId: ['Pipa ukur SS316L / Hastelloy / Titanium', 'Liner PTFE / PFA / Keramik tahan aus'],
    standards: 'ISO 5167 (DP) · OIML R117 / AGA / NAMUR · Ex d/ia',
    mechIntEn: 'Flanged/wafer spool, grounding rings (magmeter), straight upstream/downstream pipe runs',
    mechIntId: 'Flens/wafer spool, cincin grounding (magmeter) & panjang pipa lurus memadai',
    ctrlIntEn: '4–20 mA + HART, Pulse/Frequency totalizer, Modbus RS-485 / Profibus / Ethernet-IP',
    ctrlIntId: 'Output 4–20 mA + HART, pulsa totalizer & Modbus RS-485 / Profibus',
    tags: ['modulating-control', 'smart-iiot'],
    relatedProductIds: ['ind-process-transmitters', 'ind-pneumatic-control-valves', 'ind-chemical-dosing-pumps'],
    relatedSolutionIds: ['sys-metering-skids', 'sys-process-control', 'sys-instrumentation-control'],
    relatedService: 'iiot-digitalization',
  },
  {
    id: 'ind-level-instruments',
    categoryId: 'process-instrumentation',
    nameEn: 'Level Instruments',
    nameId: 'Instrumen Pengukur Level',
    overviewEn:
      '80 GHz non-contact radar, guided-wave radar (GWR), ultrasonic, differential-pressure level transmitters, and magnetic flapper gauges with trip switches.',
    overviewId:
      'Radar level non-kontak 80 GHz, guided-wave radar (GWR), ultrasonik, transmitter level DP, serta magnetic level gauge dengan sakelar alarm/trip.',
    principleEn:
      'Tracks liquid, interface, or bulk-solid height via high-frequency microwave reflections, hydrostatic head pressure, or magnetic float coupling.',
    principleId:
      'Mengukur ketinggian cairan, antarmuka, atau padatan melalui pantulan gelombang mikro radar, tekanan hidrostatik, atau pelampung magnetik.',
    appsEn: ['Chemical day-tank & dosing skid level monitoring', 'Separator interface & scrubber vessel level interlocks', 'Wet-well pump sump start/stop control'],
    appsId: ['Level tangki bahan kimia pada paket skid dosing', 'Kontrol level separator & scrubber bertekanan', 'Kontrol start/stop pompa bak penampungan'],
    specs: [
      { labelEn: 'Selection Basis', labelId: 'Basis Pemilihan', valEn: 'Selected by dielectric constant, foam/vapor presence, pressure & nozzle size', valId: 'Dipilih berdasarkan konstanta dielektrik, busa/uap, tekanan & ukuran nozzle' },
    ],
    configsEn: ['80 GHz FMCW non-contact radar', 'Coaxial/rod/rope Guided Wave Radar', 'Side-mounted magnetic level gauge + transmitter + switches'],
    configsId: ['Radar non-kontak 80 GHz', 'Guided Wave Radar tipe batang/koaksial/kabel', 'Magnetic level gauge lengkap dengan switch & transmitter'],
    materialsEn: ['SS316L / PTFE / PEEK / Hastelloy wetted probes & chambers'],
    materialsId: ['Probe dan chamber SS316L / PTFE / PEEK / Hastelloy'],
    standards: 'IEC 61508 SIL-2 · ATEX / IECEx · ASME B31.3 chambers',
    mechIntEn: 'Top vessel flange/thread or side-mounted external bridle chamber with isolation/drain valves',
    mechIntId: 'Nozzle atas tangki atau external bridle chamber dengan katup isolasi & drain',
    ctrlIntEn: '4–20 mA HART continuous level + discrete LSHH/LSLL safety switches',
    ctrlIntId: 'Sinyal level kontinu 4–20 mA HART + sakelar batas aman LSHH/LSLL',
    tags: ['modulating-control', 'safety-sil'],
    relatedProductIds: ['ind-process-transmitters', 'ind-chemical-dosing-pumps', 'ind-submersible-pumps'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-process-control', 'sys-instrumentation-control'],
    relatedService: 'iiot-digitalization',
  },
  {
    id: 'ind-analytical-instruments',
    categoryId: 'process-instrumentation',
    nameEn: 'Analytical Instruments',
    nameId: 'Instrumen Analitik Proses',
    overviewEn:
      'Online industrial pH/ORP, conductivity, dissolved oxygen, turbidity, residual chlorine, and gas analyzers for process quality and effluent compliance.',
    overviewId:
      'Analyzer proses online untuk pH/ORP, konduktivitas, oksigen terlarut (DO), kekeruhan, residu klorin, dan analisis gas guna kendali mutu dan lingkungan.',
    principleEn:
      'Measures chemical or electrochemical properties continuously using specialized glass/optical/amperometric probes inside bypass sample panels or inline holders.',
    principleId:
      'Mengukur sifat kimia atau elektrokimia fluida secara kontinu menggunakan sensor optik/elektrokimia di dalam panel sampel atau holder pipa.',
    appsEn: ['Boiler water & cooling tower conductivity/pH dosing', 'Wastewater & effluent environmental compliance', 'Process gas O2, H2S, moisture & dew-point analysis'],
    appsId: ['Kontrol pH/konduktivitas air boiler & cooling tower', 'Pemantauan baku mutu air limbah (IPAL)', 'Analisis kadar air (dew-point), O2 & gas proses'],
    specs: [
      { labelEn: 'Sample Conditioning', labelId: 'Kondisi Sampel', valEn: 'Requires pressure/temperature reduction & filtration ahead of sensitive probes', valId: 'Sering memerlukan panel pengondisi tekanan, suhu, dan filtrasi sampel' },
    ],
    configsEn: ['Inline retractable sensor holder', 'Wall/skid-mounted sample conditioning panel', 'Multi-parameter digital analyzer controller'],
    configsId: ['Holder sensor inline yang dapat ditarik saat operasi', 'Panel sampel terpasang pada skid', 'Kontroler analitik digital multi-parameter'],
    materialsEn: ['SS316L / PVDF / PEEK / Titanium sensor bodies', 'Borosilicate / Sapphire optics'],
    materialsId: ['Bodi sensor SS316L / PVDF / PEEK', 'Optik safir / kaca laboratorium'],
    standards: 'NAMUR NE 43 · IP66/67 · Ex d/ia (gas & hazardous liquids)',
    mechIntEn: 'Bypass sample manifold with isolation valves, pressure regulator, rotameter & drain',
    mechIntId: 'Manifold sampel bypass dengan katup isolasi, regulator tekanan, flow indicator & drain',
    ctrlIntEn: 'Dual 4–20 mA HART, Modbus RS-485, relay dosing control & sensor health diagnostics',
    ctrlIntId: 'Dual 4–20 mA HART, Modbus RS-485, relai kontrol dosing & diagnostik sensor',
    tags: ['smart-iiot', 'modulating-control'],
    relatedProductIds: ['ind-chemical-dosing-pumps', 'ind-smart-field-instruments', 'ind-process-transmitters'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-instrumentation-control', 'sys-process-control'],
    relatedService: 'iiot-digitalization',
  },
  {
    id: 'ind-process-transmitters',
    categoryId: 'process-instrumentation',
    nameEn: 'Process Transmitters',
    nameId: 'Process Transmitter (P / DP / T / Flow / Level)',
    overviewEn:
      'Smart microprocessor-based gauge, differential, absolute pressure, and multivariable transmitters converting primary process signals into linearized digital telemetry.',
    overviewId:
      'Transmitter proses cerdas (tekanan, diferensial, absolut, dan multivariabel) yang mengubah sinyal elemen ukur menjadi keluaran presisi standar PLC/DCS.',
    principleEn:
      'Digitizes silicon-capacitance or piezoresistive sensor output, compensates for ambient temperature drift, and transmits 4–20 mA + HART / Fieldbus signals.',
    principleId:
      'Mendigitalkan sinyal sensor, mengompensasi pengaruh suhu ambien secara internal, dan mengirim sinyal terkalibrasi 4–20 mA + HART atau Fieldbus.',
    appsEn: ['Closed-loop PID control across pumps, compressors & heaters', 'Skid differential pressure across filters & orifice plates', 'SIL-2 safety instrumented system (SIS) loops'],
    appsId: ['Loop kendali PID pada pompa, kompresor & pemanas', 'Pengukuran beda tekanan filter & plat orifice pada skid', 'Loop keselamatan SIS bersertifikat SIL-2'],
    specs: [
      { labelEn: 'Turndown & Diagnostics', labelId: 'Rasio & Diagnostik', valEn: 'High rangeability with NAMUR NE 43 fault-current signaling & plugged-impulse alerts', valId: 'Rentang ukur fleksibel dengan diagnostik gangguan NAMUR NE 43 & deteksi saluran tersumbat' },
    ],
    configsEn: ['Direct-mount or remote diaphragm-seal capillary', 'Gauge, absolute, or differential pressure', 'Local backlit LCD + external zero/span buttons'],
    configsId: ['Pemasangan langsung atau remote diaphragm seal', 'Gauge, absolut, atau differential pressure', 'Layar LCD lokal dengan tombol kalibrasi'],
    materialsEn: ['SS316L / Hastelloy C / Tantalum diaphragms', 'Copper-free aluminum or SS316L housing'],
    materialsId: ['Diafragma SS316L / Hastelloy C / Tantalum', 'Rumah aluminium atau SS316L'],
    standards: 'HART 7 · IEC 61508 SIL-2/3 · NAMUR NE 43 · ATEX/IECEx',
    mechIntEn: '2/3/5-valve SS316 manifold, 1/2" NPT process ports, mounting bracket on skid stanchion',
    mechIntId: 'Manifold 2/3/5-valve SS316, sambungan 1/2" NPT & bracket pada rangka skid',
    ctrlIntEn: '24 VDC 2-wire 4–20 mA + HART, Foundation Fieldbus, or WirelessHART option',
    ctrlIntId: '2-kawat 24 VDC 4–20 mA + HART, Fieldbus, atau opsi WirelessHART',
    tags: ['modulating-control', 'smart-iiot', 'safety-sil'],
    relatedProductIds: ['ind-pressure-instruments', 'ind-temperature-instruments', 'ind-smart-field-instruments'],
    relatedSolutionIds: ['sys-instrumentation-control', 'sys-process-control', 'sys-metering-skids'],
    relatedService: 'iiot-digitalization',
  },

  // =========================================================================
  // 8. CONDITION MONITORING & DIGITAL INSTRUMENTATION (6)
  // =========================================================================
  {
    id: 'ind-vibration-sensors',
    categoryId: 'condition-monitoring',
    nameEn: 'Vibration Sensors',
    nameId: 'Sensor Vibrasi Industri (Accelerometers & Probes)',
    overviewEn:
      'Industrial IEPE piezoelectric accelerometers, 4–20 mA loop-powered vibration transmitters, triaxial MEMS sensors, and API 670 eddy-current proximity probes.',
    overviewId:
      'Sensor vibrasi industri IEPE akselerometer, transmitter vibrasi 4–20 mA, sensor triaksial MEMS, serta proximity probe standar API 670 untuk mesin berputar.',
    principleEn:
      'Senses bearing housing acceleration/velocity or shaft relative displacement so analysts and controllers can detect unbalance, misalignment, looseness, cavitation, and bearing defects.',
    principleId:
      'Mendeteksi percepatan/kecepatan getaran rumah bearing atau pergeseran poros untuk mengidentifikasi unbalance, misalignment, kavitasi, dan kerusakan bearing.',
    appsEn: ['Centrifugal pumps, fans, motors & gearboxes', 'API compressors & steam/gas turbines', 'Skid-mounted rotating machinery protection & CBM'],
    appsId: ['Pompa sentrifugal, fan, motor listrik & gearbox', 'Kompresor API & turbin uap/gas', 'Proteksi dan pemantauan kondisi mesin pada skid'],
    specs: [
      { labelEn: 'Mounting & Bandwidth', labelId: 'Pemasangan & Frekuensi', valEn: 'Stud-mounted M6/M8 spot-faced pads required for reliable high-frequency FFT capture', valId: 'Pemasangan stud M6/M8 pada permukaan rata disarankan untuk akurasi spektrum FFT' },
    ],
    configsEn: ['4–20 mA overall velocity RMS transmitter (for PLC)', 'Dynamic IEPE accelerometer (100 mV/g for FFT)', 'Triaxial wired or wireless IIoT node'],
    configsId: ['Transmitter kecepatan RMS 4–20 mA ke PLC', 'Akselerometer dinamis IEPE untuk spektrum FFT', 'Node sensor triaksial kabel atau nirkabel IIoT'],
    materialsEn: ['Hermetically welded SS316L sensor body', 'Armored FEP/Polyurethane MIL-C-5015 cable'],
    materialsId: ['Bodi sensor SS316L terlas kedap', 'Kabel berlapis pelindung industri'],
    standards: 'ISO 10816 / ISO 20816 · API 670 · ATEX / IECEx',
    mechIntEn: 'M6/M8 tapped mounting pad on DE/NDE bearing housings, conduit & skid junction box',
    mechIntId: 'Lubang tap M6/M8 pada rumah bearing DE/NDE menuju junction box skid',
    ctrlIntEn: '4–20 mA RMS to PLC alarm/trip + raw waveform/FFT uplink to online monitoring server',
    ctrlIntId: 'Sinyal 4–20 mA RMS ke alarm PLC + data waveform/FFT ke sistem analitik kondisi',
    tags: ['smart-iiot', 'rotating'],
    relatedProductIds: ['ind-online-cm-systems', 'ind-temperature-monitoring-sensors', 'ind-centrifugal-pumps'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-pump-skids', 'sys-compressor-skids'],
    relatedService: 'maintenance-reliability',
    calculatorType: 'roi_tco',
  },
  {
    id: 'ind-temperature-monitoring-sensors',
    categoryId: 'condition-monitoring',
    nameEn: 'Temperature Monitoring Sensors',
    nameId: 'Sensor Pemantauan Temperatur Aset',
    overviewEn:
      'Bearing-housing RTDs, motor stator winding temperature sensors, and non-contact industrial infrared thermal monitoring sensors for continuous asset health tracking.',
    overviewId:
      'Sensor RTD rumah bearing, sensor suhu lilitan stator motor, dan sensor termal inframerah kontinu untuk deteksi dini panas berlebih pada peralatan.',
    principleEn:
      'Tracks localized mechanical friction, seal-face heating, or electrical insulation thermal rise against baseline load and ambient references.',
    principleId:
      'Memantau kenaikan panas lokal akibat gesekan mekanis, kerusakan seal, atau beban berlebih listrik dibandingkan baseline operasi normal.',
    appsEn: ['Motor winding & pump bearing thermal protection', 'Switchgear busbar & MCC cabinet hotspot detection', 'Gearbox oil sump & mechanical seal-chamber monitoring'],
    appsId: ['Proteksi suhu lilitan motor & bearing pompa', 'Deteksi titik panas panel MCC & switchgear', 'Pemantauan suhu oli gearbox & ruang mechanical seal'],
    specs: [
      { labelEn: 'Diagnostic Role', labelId: 'Peran Diagnostik', valEn: 'Correlated with load and vibration to distinguish lubrication/friction issues from ambient swings', valId: 'Dikorelasikan dengan beban dan vibrasi untuk mengonfirmasi gangguan pelumasan/gesekan' },
    ],
    configsEn: ['Spring-loaded bearing RTD probe', 'Dual-element stator slot RTD', 'Fixed infrared pyrometer / wireless surface node'],
    configsId: ['Probe RTD bearing tipe pegas', 'RTD lilitan stator', 'Sensor inframerah tetap / node nirkabel'],
    materialsEn: ['SS316 probe sheath / fiberglass insulated leads'],
    materialsId: ['Selubung probe SS316 / isolasi tahan panas'],
    standards: 'IEC 60751 · API 670 (bearing RTD)',
    mechIntEn: '1/8" or 1/2" NPT bearing housing adapter or magnetic/bracket IR sightline',
    mechIntId: 'Adaptor NPT pada rumah bearing atau bracket pandang sensor inframerah',
    ctrlIntEn: 'Direct PLC RTD card, 4–20 mA transmitter, or WirelessHART/LoRaWAN gateway',
    ctrlIntId: 'Input modul RTD PLC, transmitter 4–20 mA, atau gateway nirkabel',
    tags: ['smart-iiot', 'thermal-duty'],
    relatedProductIds: ['ind-vibration-sensors', 'ind-online-cm-systems', 'ind-temperature-instruments'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-instrumentation-control'],
    relatedService: 'maintenance-reliability',
  },
  {
    id: 'ind-pressure-monitoring-sensors',
    categoryId: 'condition-monitoring',
    nameEn: 'Pressure Monitoring Sensors',
    nameId: 'Sensor Pemantauan Tekanan & Kavitasi',
    overviewEn:
      'High-speed dynamic pressure transducers and compact skid pressure monitoring sensors detecting pump cavitation, filter clogging, and hydraulic pulsation.',
    overviewId:
      'Sensor tekanan respons cepat dan sensor tekanan kompak untuk mendeteksi kavitasi pompa, penyumbatan filter, serta pulsasi hidraulik.',
    principleEn:
      'Captures steady and transient pressure fluctuations on pump suction, seal flush, and filter differentials to provide process context to vibration diagnostics.',
    principleId:
      'Merekam tekanan statis dan fluktuasi tekanan cepat pada sisi hisap pompa, seal flush, dan beda tekanan filter untuk validasi diagnostik.',
    appsEn: ['Pump suction NPSH margin & cavitation detection', 'Duplex strainer & hydraulic filter clogging alerts', 'Seal barrier pot pressure tracking (API Plan 52/53)'],
    appsId: ['Deteksi margin NPSH & kavitasi hisap pompa', 'Peringatan penyumbatan strainer/filter', 'Pemantauan tekanan tangki seal barrier (API Plan 52/53)'],
    specs: [
      { labelEn: 'Signal Output', labelId: 'Keluaran Sinyal', valEn: '4–20 mA, 0–10 V, IO-Link, or dynamic voltage for pulsation analysis', valId: '4–20 mA, 0–10 V, IO-Link, atau tegangan dinamis untuk analisis pulsasi' },
    ],
    configsEn: ['Compact flush-diaphragm sensor', 'Dynamic pressure transducer', 'IO-Link smart gauge/switch combo'],
    configsId: ['Sensor diafragma rata tahan kotor', 'Transducer tekanan dinamis', 'Kombinasi switch & transmitter IO-Link'],
    materialsEn: ['SS316L / Ceramic Al2O3 / Hastelloy wetted cell'],
    materialsId: ['Sel ukur SS316L / Keramik / Hastelloy'],
    standards: 'CE / EMC industrial · IO-Link · IP67/69K',
    mechIntEn: '1/4" or 1/2" NPT/G process port with isolation root needle valve',
    mechIntId: 'Port 1/4" atau 1/2" NPT/G dengan katup isolasi jarum',
    ctrlIntEn: '4–20 mA / IO-Link / Modbus telemetry feeding edge diagnostics or PLC alarms',
    ctrlIntId: 'Telemetri 4–20 mA / IO-Link / Modbus menuju PLC atau sistem diagnostik',
    tags: ['smart-iiot', 'high-pressure'],
    relatedProductIds: ['ind-vibration-sensors', 'ind-process-transmitters', 'ind-strainers'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-pumping-systems'],
    relatedService: 'iiot-digitalization',
  },
  {
    id: 'ind-online-cm-systems',
    categoryId: 'condition-monitoring',
    nameEn: 'Online Condition Monitoring Systems',
    nameId: 'Sistem Pemantauan Kondisi Online (CBM/PdM)',
    overviewEn:
      'Multi-channel online vibration, temperature, and electrical signature (MCSA) acquisition racks providing continuous FFT spectra, alarms, and machinery protection.',
    overviewId:
      'Sistem akuisisi data kondisi multi-kanal secara online (vibrasi spektrum FFT, temperatur, dan arus motor MCSA) untuk deteksi dini dan proteksi mesin.',
    principleEn:
      'Samples high-frequency dynamic sensor channels continuously or on scheduled triggers, extracting overall RMS, bearing envelope, and FFT peaks for condition trending.',
    principleId:
      'Mengakuisisi sinyal sensor berfrekuensi tinggi secara kontinu untuk mengekstrak tren RMS, bearing envelope, dan spektrum FFT secara otomatis.',
    appsEn: ['Critical plant bottleneck pumps, compressors & turbines', 'Unmanned remote booster or pipeline stations', 'Automated alarm escalation into plant CMMS/historian'],
    appsId: ['Pompa, kompresor & turbin bottleneck utama pabrik', 'Stasiun booster terpencil tanpa operator tetap', 'Integrasi peringatan ke sistem CMMS/historian pabrik'],
    specs: [
      { labelEn: 'Validation Rule', labelId: 'Catatan Validasi', valEn: 'Distinguishes direct sensor measurements from spectrum-based condition inference; physical verification required before major overhaul', valId: 'Memisahkan pengukuran fisik langsung dari inferensi analitik; tetap memerlukan verifikasi lapangan' },
    ],
    configsEn: ['4 to 32+ channel DIN-rail DAQ units', 'API 670 SIL-rated machinery protection rack', 'Edge analytics server with historian connector'],
    configsId: ['Unit DAQ DIN-rail 4 s.d. 32+ kanal', 'Rak proteksi mesin sesuai standar API 670', 'Server analitik edge terhubung ke historian'],
    materialsEn: ['Industrial DIN-rail / NEMA 4X SS316 field cabinet'],
    materialsId: ['Kabinet industri DIN-rail / panel luar ruangan SS316'],
    standards: 'ISO 10816 / 20816 · API 670 · OPC UA · IEC 62443',
    mechIntEn: 'NEMA 4X / IP65 local panel mounted on skid frame or MCC room wall',
    mechIntId: 'Panel IP65/NEMA 4X terpasang di rangka skid atau ruang kontrol MCC',
    ctrlIntEn: '4–20 mA relay trip outputs + OPC UA / Modbus TCP / MQTT historian integration',
    ctrlIntId: 'Kontak relai trip + integrasi OPC UA / Modbus TCP / MQTT ke historian',
    tags: ['smart-iiot', 'rotating'],
    relatedProductIds: ['ind-vibration-sensors', 'ind-temperature-monitoring-sensors', 'ind-iiot-monitoring-devices'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-instrumentation-control'],
    relatedService: 'maintenance-reliability',
    calculatorType: 'roi_tco',
  },
  {
    id: 'ind-smart-field-instruments',
    categoryId: 'condition-monitoring',
    nameEn: 'Smart Field Instruments',
    nameId: 'Instrumen Lapangan Cerdas (HART / Fieldbus / IO-Link)',
    overviewEn:
      'Digital field instruments embedding self-diagnostics, multivariable sensing, and bidirectional asset-management communication over existing plant wiring.',
    overviewId:
      'Instrumen lapangan digital dengan fitur diagnostik mandiri, pengukuran multivariabel, dan komunikasi dua arah melalui jaringan kabel eksisting.',
    principleEn:
      'Overlays digital FSK (HART), Fieldbus, or IO-Link telemetry on standard field cabling to expose device health, calibration status, and secondary process variables.',
    principleId:
      'Menambahkan sinyal digital HART, Fieldbus, atau IO-Link di atas jalur kabel instrumen untuk membaca kesehatan perangkat dan variabel sekunder.',
    appsEn: ['Zero-rewire brownfield plant digitalization', 'Predictive valve & transmitter health verification', 'Automated calibration & asset register tracking'],
    appsId: ['Digitalisasi pabrik eksisting tanpa tarik kabel ulang', 'Pemantauan kesehatan control valve & transmitter', 'Pencatatan status kalibrasi otomatis'],
    specs: [
      { labelEn: 'Protocols', labelId: 'Protokol Digital', valEn: 'HART 7, WirelessHART, Foundation Fieldbus, Profibus PA, IO-Link', valId: 'HART 7, WirelessHART, Foundation Fieldbus, Profibus PA, IO-Link' },
    ],
    configsEn: ['Smart transmitters & positioners', 'HART multiplexers for legacy DCS', 'IO-Link master blocks on modular skids'],
    configsId: ['Transmitter & positioner digital', 'Multiplexer HART untuk panel eksisting', 'Blok master IO-Link di paket skid'],
    materialsEn: ['Industrial field-grade aluminum / SS316L housings'],
    materialsId: ['Rumah instrumen kelas industri aluminium / SS316L'],
    standards: 'NAMUR NE 107 · HART 7 · IEC 61158',
    mechIntEn: 'Standard instrument ports + skid marshalling junction box',
    mechIntId: 'Koneksi instrumen standar menuju junction box utama skid',
    ctrlIntEn: '24 VDC loops with HART/Fieldbus asset diagnostics routed to AMS/SCADA',
    ctrlIntId: 'Loop 24 VDC dengan data diagnostik HART/Fieldbus ke SCADA/AMS',
    tags: ['smart-iiot', 'modulating-control'],
    relatedProductIds: ['ind-process-transmitters', 'ind-positioners', 'ind-iiot-monitoring-devices'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-instrumentation-control'],
    relatedService: 'iiot-digitalization',
  },
  {
    id: 'ind-iiot-monitoring-devices',
    categoryId: 'condition-monitoring',
    nameEn: 'IIoT Monitoring Devices',
    nameId: 'Perangkat Monitoring & Gateway Edge IIoT',
    overviewEn:
      'Wireless vibration/temperature sensor nodes, cellular/LoRaWAN/WirelessHART gateways, and OT/IT edge collectors enabling scalable brownfield plant monitoring.',
    overviewId:
      'Node sensor nirkabel vibrasi/suhu, gateway LoRaWAN/WirelessHART, dan edge collector OT/IT untuk pemantauan aset pabrik secara bertahap dan aman.',
    principleEn:
      'Collects field measurements over encrypted wireless or read-only OT taps and publishes structured JSON/OPC UA telemetry to plant historians or monitoring dashboards.',
    principleId:
      'Mengumpulkan pengukuran sensor melalui protokol nirkabel terenkripsi atau pembacaan satu arah OT lalu mengirimkannya ke historian atau dashboard analitik.',
    appsEn: ['Balance-of-plant pumps & conveyors outside wired DCS', 'Pilot IIoT reliability programs across mining, palm oil & cement', 'Remote utility skid telemetry & energy KPI tracking'],
    appsId: ['Pompa & konveyor di luar jangkauan kabel DCS', 'Program pilot keandalan IIoT di tambang, sawit & semen', 'Telemetri skid utilitas jarak jauh & pelacakan energi'],
    specs: [
      { labelEn: 'OT/IT Security', labelId: 'Keamanan OT/IT', valEn: 'Read-only OT decoupling, TLS encryption & IEC 62443 firewall alignment', valId: 'Pemisahan jaringan OT baca-saja, enkripsi TLS & kesesuaian IEC 62443' },
    ],
    configsEn: ['Battery-powered WirelessHART / LoRaWAN nodes', 'Industrial DIN-rail LTE/Ethernet edge gateways', 'One-way data diode / read-only OPC UA bridge'],
    configsId: ['Node nirkabel baterai WirelessHART / LoRaWAN', 'Gateway edge DIN-rail Ethernet/LTE', 'Jembatan OPC UA baca-saja untuk keamanan PLC'],
    materialsEn: ['IP66/68 polycarbonate or SS316/aluminum industrial housings; Ex ia option'],
    materialsId: ['Housing industri IP66/68 dengan opsi sertifikasi zona berbahaya Ex ia'],
    standards: 'OPC UA · MQTT (TLS) · IEEE 802.15.4 · IEC 62443',
    mechIntEn: 'Magnetic/stud mount sensor nodes + DIN-rail gateway in skid/MCC panel',
    mechIntId: 'Sensor terpasang di casing mesin + gateway DIN-rail di dalam panel MCC/skid',
    ctrlIntEn: 'Modbus TCP, OPC UA, MQTT over TLS; zero write-access to safety PLC loops',
    ctrlIntId: 'Modbus TCP, OPC UA, MQTT terenkripsi tanpa akses tulis ke loop kontrol keselamatan',
    tags: ['smart-iiot'],
    relatedProductIds: ['ind-vibration-sensors', 'ind-online-cm-systems', 'ind-smart-field-instruments'],
    relatedSolutionIds: ['sys-digital-iiot-systems', 'sys-instrumentation-control'],
    relatedService: 'iiot-digitalization',
    calculatorType: 'roi_tco',
  },

  // =========================================================================
  // 9. FILTRATION & PROCESS AUXILIARIES (6)
  // =========================================================================
  {
    id: 'ind-industrial-filters',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Industrial Filters',
    nameId: 'Filter Industri (Cartridge / Bag / Self-Cleaning)',
    overviewEn:
      'ASME-coded cartridge, bag, coalescing, and automatic self-cleaning filters maintaining fluid cleanliness and protecting fine nozzles, control trims, and membranes.',
    overviewId:
      'Filter industri tipe cartridge, bag, coalescing, dan self-cleaning otomatis berstandar ASME untuk menjaga kebersihan fluida serta melindungi control valve dan membran.',
    principleEn:
      'Forces liquid or gas through pleated, depth, or sintered media rated from 0.1 to 200+ microns, retaining suspended solids or aerosols while tracking ΔP.',
    principleId:
      'Menyaring cairan atau gas melewati media filter terukur (mikron) untuk menahan partikulat padat maupun tetesan cair sembari dipantau beda tekanannya.',
    appsEn: ['Pre-RO & boiler feed fine filtration', 'Fuel gas, seal gas & instrument air particulate/oil removal', 'Amine, glycol, solvent & process water polishing'],
    appsId: ['Pra-filtrasi membran RO & air umpan boiler', 'Pemurnian gas bakar, seal gas & udara instrumen', 'Filtrasi amina, pelarut, dan air proses industri'],
    specs: [
      { labelEn: 'Sizing Parameters', labelId: 'Parameter Pemilihan', valEn: 'Micron rating, absolute/nominal beta ratio, clean/dirty ΔP & housing MAWP', valId: 'Ukuran mikron, rasio efisiensi, ΔP bersih/kotor & tekanan desain bejana' },
    ],
    configsEn: ['Multi-round cartridge / bag vessel', 'Simplex or duplex changeover train', 'Automatic self-cleaning scraper/backwash filter'],
    configsId: ['Vessel multi-cartridge / filter bag', 'Konfigurasi simplex atau duplex bergantian', 'Filter self-cleaning / backwash otomatis'],
    materialsEn: ['Carbon Steel / SS304 / SS316L / Duplex vessels', 'PP / Glassfiber / Sintered SS elements'],
    materialsId: ['Bejana Baja Karbon / SS304 / SS316L / Duplex', 'Elemen PP / Glassfiber / Sintered SS'],
    standards: 'ASME Sec. VIII · ISO 16889 · API 1581 (where applicable)',
    mechIntEn: 'Flanged inlet/outlet, vent/drain valves, quick-opening closure & ΔP gauge tapping ports',
    mechIntId: 'Flens masuk/keluar, katup vent/drain, tutup buka cepat & port ukur ΔP',
    ctrlIntEn: 'Differential pressure transmitter/switch (PDI/PDH) + automated backwash timer/ΔP trigger',
    ctrlIntId: 'Transmitter/switch beda tekanan (ΔP) + pemicu siklus backwash otomatis',
    tags: ['filtration-conditioning', 'high-pressure'],
    relatedProductIds: ['ind-strainers', 'ind-separators', 'ind-pressure-instruments'],
    relatedSolutionIds: ['sys-filtration-skids', 'sys-filtration-separation-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'universal_equipment',
  },
  {
    id: 'ind-strainers',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Strainers',
    nameId: 'Strainer Industri (Y / Simplex / Duplex Basket)',
    overviewEn:
      'Y-strainers, simplex basket strainers, duplex continuous-flow strainers, and temporary start-up conical strainers safeguarding pumps, flowmeters, and control valves.',
    overviewId:
      'Y-strainer, simplex basket strainer, dan duplex strainer aliran kontinu untuk melindungi impeller pompa, flowmeter, dan trim control valve dari kotoran pipa.',
    principleEn:
      'Intercepts pipe scale, weld slag, and coarse debris across perforated or mesh stainless baskets while keeping clean pressure loss minimal.',
    principleId:
      'Menangkap kerak pipa dan partikel kasar melalui keranjang berlubang/mesh dengan hilang tekan minimal agar pompa dan katup aman.',
    appsEn: ['Centrifugal & PD pump suction protection', 'Plate heat exchanger & control valve upstream guard', 'Uninterrupted duplex service on skid headers'],
    appsId: ['Proteksi hisap pompa sentrifugal & PD', 'Pelindung hulu plate heat exchanger & control valve', 'Filtrasi berkelanjutan pada skid header (duplex)'],
    specs: [
      { labelEn: 'Hydraulic Margin', labelId: 'Margin NPSH Hisap', valEn: 'Oversized open-area ratio selected to protect pump NPSHa at 50–75% plugging', valId: 'Rasio luas bukaan dipilih agar tetap aman bagi NPSHa pompa saat mulai kotor' },
    ],
    configsEn: ['Flanged Y-strainer', 'Simplex bolted-cover basket', 'Duplex 3-way changeover basket (online cleaning)'],
    configsId: ['Y-strainer berflens', 'Simplex basket strainer', 'Duplex strainer untuk pembersihan tanpa henti operasi'],
    materialsEn: ['WCB / Ductile Iron / CF8M / Bronze body', 'SS304 / SS316L perforated/mesh basket'],
    materialsId: ['Bodi WCB / Ductile Iron / SS316', 'Keranjang SS304 / SS316L'],
    standards: 'ASME B16.5 · ASME B31.3 · ASME Sec. VIII (fabricated)',
    mechIntEn: 'Inline suction/header flanges, blowdown/drain valve & differential pressure tap ports',
    mechIntId: 'Flens inline pipa hisap, katup drain bawah & port tapping beda tekanan',
    ctrlIntEn: 'Differential pressure switch/transmitter (PDH) signaling basket cleaning schedule',
    ctrlIntId: 'Sakelar/transmitter ΔP memberi peringatan jadwal pembersihan keranjang',
    tags: ['filtration-conditioning'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-plate-he', 'ind-industrial-filters', 'ind-pressure-instruments'],
    relatedSolutionIds: ['sys-filtration-skids', 'sys-pumping-systems', 'sys-filtration-separation-systems'],
    relatedService: 'maintenance-reliability',
  },
  {
    id: 'ind-separators',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Separators',
    nameId: 'Separator Gas / Cairan & Coalescer',
    overviewEn:
      'Cyclonic, vane-pack, mesh-demister, and filter-coalescing separator vessels removing entrained liquid mist and solid droplets upstream of compressors and burners.',
    overviewId:
      'Separator siklonik, vane-pack, mist eliminator, dan filter-coalescer untuk memisahkan tetesan cairan serta partikulat dari aliran gas sebelum masuk kompresor atau burner.',
    principleEn:
      'Uses centrifugal momentum, gravitational settling, wire-mesh coalescence, and hydrophobic cartridges to disengage droplets down to sub-micron levels.',
    principleId:
      'Memanfaatkan gaya sentrifugal, pengendapan gravitasi, dan koalesensi untuk memisahkan kabut cairan dan partikulat dari aliran gas.',
    appsEn: ['Compressor suction knockout & fuel gas scrubbers', 'Steam moisture separation ahead of turbines/valves', 'Oil-water or liquid-liquid phase separation'],
    appsId: ['Scrubber hisap kompresor & separator gas bakar', 'Pemisah uap basah sebelum turbin atau control valve', 'Pemisahan fasa minyak-air atau gas-cairan'],
    specs: [
      { labelEn: 'Vessel Internals', labelId: 'Internal Bejana', valEn: 'Inlet diverter, wire-mesh / vane mist extractor & coalescing stage per gas density', valId: 'Dilengkapi inlet diverter, demister mesh/vane atau elemen coalescer sesuai sifat gas' },
    ],
    configsEn: ['Vertical/horizontal gas knockout drum', 'Filter-separator with coalescing stage', 'Cyclonic steam/air moisture separator'],
    configsId: ['Knockout drum vertikal/horizontal', 'Filter-separator tahap koalesensi', 'Separator siklonik uap & udara tekan'],
    materialsEn: ['SA-516 Gr. 70 Carbon Steel / SS316L vessels', 'SS316L / Monel demister internals'],
    materialsId: ['Bejana baja karbon SA-516 Gr.70 / SS316L', 'Internal demister SS316L / Monel'],
    standards: 'ASME Sec. VIII Div. 1 · API 12J · ASME B31.3/B31.8',
    mechIntEn: 'Gas inlet/outlet flanges, liquid boot drain header, PSV nozzle & sight glass/level bridle',
    mechIntId: 'Flens gas masuk/keluar, drain cairan boot, nozzle PSV & bridle indikator level',
    ctrlIntEn: 'Guided-wave/DP level transmitter, LSHH trip to compressor ESD & automatic drain valve',
    ctrlIntId: 'Transmitter level radar/DP, trip level tinggi LSHH ke ESD kompresor & drain otomatis',
    tags: ['filtration-conditioning', 'high-pressure'],
    relatedProductIds: ['ind-reciprocating-compressors', 'ind-screw-compressors', 'ind-level-instruments', 'ind-psv'],
    relatedSolutionIds: ['sys-filtration-separation-systems', 'sys-compressor-skids', 'sys-metering-skids'],
    relatedService: 'engineering-solutions',
  },
  {
    id: 'ind-cooling-systems',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Cooling Systems',
    nameId: 'Unit & Modul Sistem Pendingin',
    overviewEn:
      'Closed-loop glycol/water tempering modules, seal-flush cooler units, and packaged recirculation cooling loops stabilizing equipment operating temperatures.',
    overviewId:
      'Modul pendingin sirkuit tertutup air/glikol, cooler pembilas seal (API Plan 21/23), dan paket resirkulasi pendingin untuk menjaga suhu aman peralatan.',
    principleEn:
      'Circulates clean treated coolant continuously through heat-generating bearings, seals, or process jackets and rejects heat via plate or air-cooled exchangers.',
    principleId:
      'Mengalirkan media pendingin bersih secara tertutup ke bearing, seal, atau jaket proses lalu membuang panasnya lewat heat exchanger.',
    appsEn: ['Mechanical seal flush cooling (API 682 plans)', 'VFD/rectifier & induction furnace closed cooling', 'Compressor & hydraulic power pack oil-water cooling'],
    appsId: ['Pendingin flush mechanical seal (API 682)', 'Pendingin tertutup panel VFD, tungku & mesin proses', 'Pendingin oli kompresor dan unit hidrolik'],
    specs: [
      { labelEn: 'Loop Protection', labelId: 'Proteksi Sirkuit', valEn: 'Includes expansion vessel, makeup line, air vent & flow/temp switches', valId: 'Dilengkapi tangki ekspansi, jalur makeup, air vent & sensor aliran/suhu' },
    ],
    configsEn: ['Compact seal cooler coil/plate module', 'Closed-loop pump + PHE + expansion skid', 'Air-blast dry cooling radiator unit'],
    configsId: ['Modul pendingin flush seal mekanis', 'Paket tertutup pompa + PHE + tangki ekspansi', 'Radiator pendingin udara kering tertutup'],
    materialsEn: ['SS316L / Copper / Carbon Steel piping & tanks'],
    materialsId: ['Pemipaan dan tangki SS316L / Baja Karbon'],
    standards: 'API 682 (seal cooling) · ASME Sec. VIII · ASHRAE/industrial',
    mechIntEn: 'Supply/return cooling headers, expansion tank vent & glycol fill connection',
    mechIntId: 'Header suplai/balik pendingin, vent tangki ekspansi & sambungan pengisian',
    ctrlIntEn: 'Coolant outlet RTD, flow switch trip & modulating bypass/VFD pump control',
    ctrlIntId: 'RTD temperatur keluaran, sakelar aliran (flow switch) & kontrol bypass/VFD',
    tags: ['thermal-duty', 'filtration-conditioning'],
    relatedProductIds: ['ind-plate-he', 'ind-air-cooled-he', 'ind-centrifugal-pumps'],
    relatedSolutionIds: ['sys-industrial-cooling', 'sys-circulation-systems'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
  },
  {
    id: 'ind-lubrication-systems',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Lubrication Systems',
    nameId: 'Sistem Pelumasan & Konsol Oli (Lube-Oil)',
    overviewEn:
      'Pressurized circulating lube-oil consoles, dual-pump oil conditioning units, and offline kidney-loop filtration modules for gearboxes, compressors, and turbines.',
    overviewId:
      'Konsol pelumasan bertekanan, unit pengondisian oli pompa ganda, dan modul filtrasi bypass (kidney-loop) untuk gearbox besar, kompresor, dan turbin.',
    principleEn:
      'Pumps temperature-controlled, fine-filtered lubricating oil at regulated supply pressure to hydrodynamic bearings and gears before returning to a baffled reservoir.',
    principleId:
      'Memompa oli pelumas yang telah disaring halus dan didinginkan pada tekanan teratur menuju bearing maupun roda gigi sebelum kembali ke tangki.',
    appsEn: ['Heavy-duty cement/mining mill & kiln gearboxes', 'API centrifugal/reciprocating compressor & turbine trains', 'Offline oil dehydration & varnish/particulate polishing'],
    appsId: ['Gearbox mill & kiln pabrik semen/pertambangan', 'Kompresor API dan turbin pembangkit', 'Pemurnian oli offline dari partikel dan kadar air'],
    specs: [
      { labelEn: 'Cleanliness Target', labelId: 'Target Kebersihan', valEn: 'Duplex 3–10 micron high-beta filtration with zero-interruption changeover', valId: 'Filtrasi duplex 3–10 mikron ber-efisiensi tinggi tanpa menghentikan aliran' },
    ],
    configsEn: ['API 614 pressurized lube-oil console', 'Compact gearbox lube-cooler-filter unit', 'Portable/mounted kidney-loop oil purifier'],
    configsId: ['Konsol pelumasan standar API 614', 'Unit pelumas-pendingin-filter kompak untuk gearbox', 'Unit pemurni oli offline portabel/tetap'],
    materialsEn: ['SS304/316L reservoir & piping (cleanliness standard)', 'Viton seals'],
    materialsId: ['Tangki & pemipaan SS304/316L untuk kebersihan oli', 'Seal Viton tahan temperatur'],
    standards: 'API 614 · ISO 4406 cleanliness · ASME B31.3',
    mechIntEn: 'Oil supply/return headers, duplex cooler & filter changeover, reservoir breather/heater',
    mechIntId: 'Header suplai/balik oli, changeover cooler & filter duplex, pemanas tangki',
    ctrlIntEn: 'Standby pump auto-start on low oil pressure (PSL), reservoir temp PID & filter ΔP alarm',
    ctrlIntId: 'Auto-start pompa standby pada tekanan rendah, kontrol suhu oli & alarm ΔP filter',
    tags: ['filtration-conditioning', 'rotating'],
    relatedProductIds: ['ind-pd-pumps', 'ind-industrial-filters', 'ind-plate-he', 'ind-pressure-monitoring-sensors'],
    relatedSolutionIds: ['sys-utility-skids', 'sys-filtration-separation-systems'],
    relatedService: 'maintenance-reliability',
  },
  {
    id: 'ind-conditioning-auxiliaries',
    categoryId: 'filtration-auxiliaries',
    nameEn: 'Conditioning Auxiliaries',
    nameId: 'Peralatan Bantu Pengondisian Pipa & Proses',
    overviewEn:
      'Metallic bellows expansion joints, pulsation dampeners, steam traps, sight flow indicators, and sample coolers completing safe piping and skid integration.',
    overviewId:
      'Expansion joint bellows logam, pulsation dampener, steam trap, sight glass aliran, dan sample cooler untuk keandalan integrasi perpipaan dan skid.',
    principleEn:
      'Absorbs thermal pipe growth and mechanical vibration, dampens reciprocating flow spikes, drains condensate automatically without live-steam loss, and provides visual verification.',
    principleId:
      'Menyerap ekspansi termal serta getaran pipa, meredam denyut aliran pompa, membuang kondensat tanpa kebocoran uap, dan memfasilitasi inspeksi visual.',
    appsEn: ['Pump nozzle vibration & thermal stress isolation', 'PD pump pulsation control & header hammering prevention', 'Steam tracing condensate drainage & boiler water sampling'],
    appsId: ['Isolasi getaran dan tegangan termal nozzle pompa', 'Peredaman denyut pompa dosing/PD pada pipa', 'Pembuangan kondensat uap & pendinginan sampel boiler'],
    specs: [
      { labelEn: 'Component Selection', labelId: 'Pemilihan Komponen', valEn: 'Matched to line P/T, cyclic movement, gas pre-charge (dampeners) & corrosion', valId: 'Disesuaikan dengan tekanan/suhu pipa, pergerakan termal & tekanan pre-charge' },
    ],
    configsEn: ['Tie-rod metallic bellows / PTFE flex connectors', 'Bladder/diaphragm pulsation dampeners', 'Thermodynamic, inverted-bucket & float steam traps'],
    configsId: ['Expansion joint logam / konektor fleksibel PTFE', 'Pulsation dampener tipe bladder/diafragma', 'Steam trap termodinamika, bucket & float'],
    materialsEn: ['SS316L / SS321 / Inconel bellows', 'CS / SS316 / Alloy traps & housings'],
    materialsId: ['Bellows SS316L / SS321 / Inconel', 'Bodi baja karbon / SS316'],
    standards: 'EJMA (Expansion Joints) · ASME B31.3 · ASME Sec. VIII',
    mechIntEn: 'Flanged/threaded inline spool mount, isolation valves for dampener/trap servicing',
    mechIntId: 'Pemasangan inline flens/ulir dengan katup isolasi untuk kemudahan perawatan',
    ctrlIntEn: 'Optional acoustic/ultrasonic steam-trap health sensors & dampener pre-charge gauges',
    ctrlIntId: 'Opsional sensor ultrasonik kondisi steam trap & manometer tekanan dampener',
    tags: ['filtration-conditioning'],
    relatedProductIds: ['ind-chemical-dosing-pumps', 'ind-strainers', 'ind-centrifugal-pumps'],
    relatedSolutionIds: ['sys-chemical-dosing-skids', 'sys-heating-thermal-systems'],
    relatedService: 'maintenance-reliability',
  },
];

export const INDIVIDUAL_PRODUCTS: IndividualProduct[] = PRODUCT_SEEDS.map(buildIndividualProduct);

export const SYSTEM_CATEGORIES: SystemCategoryMeta[] = [
  {
    id: 'skid-packages',
    order: 1,
    name: { en: 'Skid System Packages', id: 'Paket Sistem Skid (Skid System Packages)' },
    summary: {
      en: 'Factory-assembled, pre-piped, pre-wired, and FAT-tested modular process skids combining all four engineering integration layers.',
      id: 'Paket sistem modular terakit pabrik (FAT-tested) yang menyatukan pompa/kompresor, pemipaan, katup, instrumentasi, dan panel kontrol dalam satu rangka.',
    },
    imageSrc: '/src/assets/images/service_engineering_solutions_1795848526940.jpg',
  },
  {
    id: 'fluid-handling',
    order: 2,
    name: { en: 'Fluid Handling Systems', id: 'Sistem Penanganan Fluida' },
    summary: {
      en: 'Engineered multi-pump stations, fluid transfer loops, closed circulation networks, and integrated filtration & separation trains.',
      id: 'Sistem stasiun pompa terpadu, transfer fluida proses, jaringan sirkulasi tertutup, serta sistem filtrasi dan separasi terintegrasi.',
    },
    imageSrc: '/src/assets/images/product_industrial_pumps_1795853988507.jpg',
  },
  {
    id: 'process-thermal',
    order: 3,
    name: { en: 'Process & Thermal Systems', id: 'Sistem Proses & Termal' },
    summary: {
      en: 'Integrated heat transfer loops, industrial closed cooling plants, and controlled process heating & thermal conditioning systems.',
      id: 'Sistem pertukaran panas terintegrasi, jaringan pendingin industri, serta pemanasan dan pengondisian termal proses.',
    },
    imageSrc: '/src/assets/images/product_compressors_thermal_1795853988986.jpg',
  },
  {
    id: 'automation-control',
    order: 4,
    name: { en: 'Automation & Control Systems', id: 'Sistem Otomasi & Kontrol' },
    summary: {
      en: 'Automated valve & ESD assemblies, closed-loop process control integration, smart instrumentation networks, and digital IIoT monitoring.',
      id: 'Sistem katup otomatis & ESD, kendali proses tertutup PLC/SCADA, integrasi instrumentasi, serta sistem pemantauan digital dan IIoT.',
    },
    imageSrc: '/src/assets/images/service_iiot_digitalization_1795848525590.jpg',
  },
];

interface SystemSolutionSeed {
  id: string;
  categoryId: SystemCategoryId;
  isSkidPackage: boolean;
  nameEn: string;
  nameId: string;
  overviewEn: string;
  overviewId: string;
  funcEn: string;
  funcId: string;
  appsEn: string[];
  appsId: string[];
  archEn: string;
  archId: string;
  equipEn: string[];
  equipId: string[];
  mechEn: string;
  mechId: string;
  instEn: string;
  instId: string;
  digEn: string;
  digId: string;
  sizingEn: string[];
  sizingId: string[];
  standards: string;
  configEn: string;
  configId: string;
  delivEn: string[];
  delivId: string[];
  relatedProductIds: string[];
  relatedService: ServiceModuleId;
  calculatorType?: AssessmentType;
  schematic: SchematicKind;
}

const SYS_CAT_BY_ID = Object.fromEntries(
  SYSTEM_CATEGORIES.map((c) => [c.id, c])
) as Record<SystemCategoryId, SystemCategoryMeta>;

function buildSystemSolution(seed: SystemSolutionSeed): SystemSolution {
  const cat = SYS_CAT_BY_ID[seed.categoryId];
  return {
    id: seed.id,
    categoryId: seed.categoryId,
    isSkidPackage: seed.isSkidPackage,
    name: { en: seed.nameEn, id: seed.nameId },
    overview: { en: seed.overviewEn, id: seed.overviewId },
    functionalDescription: { en: seed.funcEn, id: seed.funcId },
    applications: { en: seed.appsEn, id: seed.appsId },
    systemArchitecture: { en: seed.archEn, id: seed.archId },
    mainEquipment: { en: seed.equipEn, id: seed.equipId },
    mechanicalInterfaces: { en: seed.mechEn, id: seed.mechId },
    instrumentationInterfaces: { en: seed.instEn, id: seed.instId },
    digitalIntegration: { en: seed.digEn, id: seed.digId },
    sizingConsiderations: { en: seed.sizingEn, id: seed.sizingId },
    standards: seed.standards,
    typicalConfiguration: { en: seed.configEn, id: seed.configId },
    deliverables: { en: seed.delivEn, id: seed.delivId },
    relatedProductIds: seed.relatedProductIds,
    relatedService: seed.relatedService,
    calculatorType: seed.calculatorType,
    imageSrc: cat.imageSrc,
    schematic: seed.schematic,
  };
}

const SYSTEM_SEEDS: SystemSolutionSeed[] = [
  // =========================================================================
  // 1. SKID SYSTEM PACKAGES (7)
  // =========================================================================
  {
    id: 'sys-pump-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Pump Skid Packages',
    nameId: 'Paket Skid Pompa (Pump Skid Packages)',
    overviewEn:
      'Modular single-lift pumping skids integrating centrifugal or positive displacement pumps, suction conditioning, isolation/control/PSV headers, instrumentation, and VFD/PLC control.',
    overviewId:
      'Paket skid pompa modular terintegrasi menyatukan pompa sentrifugal/PD, pengondisian hisap, manifold isolasi/kontrol/PSV, instrumentasi proses, dan panel VFD/PLC.',
    funcEn:
      'Delivers regulated flow and discharge pressure with automated lead-lag duty/standby switching, NPSH protection, and continuous bearing/vibration monitoring.',
    funcId:
      'Menyalurkan debit dan tekanan tekan secara stabil dengan perpindahan otomatis duty/standby, proteksi hisap, dan pemantauan kondisi kontinu.',
    appsEn: ['Plant booster & transfer headers', 'Boiler feedwater & condensate return', 'Cooling water & process hydrocarbon circulation'],
    appsId: ['Header pompa booster & transfer pabrik', 'Air umpan boiler & pengembalian kondensat', 'Sirkulasi cooling water & cairan proses'],
    archEn:
      'Structural steel drip-pan skid mounting 2×100% or 3×50% pumps, common suction/discharge manifolds, duplex strainers, modulating bypass/flow control, local junction box, and optional VFD/PLC cabinet.',
    archId:
      'Rangka baja dengan drip-pan menampung 2×100% atau 3×50% pompa, header hisap/tekan bersama, strainer duplex, kontrol bypass/aliran, junction box, dan panel VFD/PLC.',
    equipEn: [
      'Centrifugal, multistage, or PD pumps (Layer 01)',
      'Duplex basket strainers & seal-flush coolers (Layer 02)',
      'Gate/ball/check valves, control valve & thermal/PD relief PSV (Layer 03)',
      'Suction/discharge PTs, flowmeter, bearing RTDs & vibration sensors (Layer 04)',
    ],
    equipId: [
      'Pompa sentrifugal, multistage, atau PD (Lapisan 01)',
      'Duplex basket strainer & pendingin seal-flush (Lapisan 02)',
      'Katup isolasi, check valve, control valve & PSV (Lapisan 03)',
      'Transmitter tekanan/aliran, RTD bearing & sensor vibrasi (Lapisan 04)',
    ],
    mechEn: 'Single-point ASME B16.5 suction/discharge battery-limit tie-ins, common drain/vent header, lifting lugs.',
    mechId: 'Sambungan flens inlet/outlet terpusat (battery limits), header drain/vent bersama & lifting lug.',
    instEn: '4–20 mA + HART pressure, ΔP, and flow transmitters wired to marshalling JB with local gauges.',
    instId: 'Transmitter tekanan, ΔP & aliran 4–20 mA HART terhubung ke junction box + manometer lokal.',
    digEn: 'VFD Modbus TCP/Profibus lead-lag sequencing + OPC UA / MQTT vibration & bearing health telemetry.',
    digId: 'Sekuens VFD lead-lag via PLC/Modbus TCP + telemetri vibrasi & suhu bearing ke SCADA/IIoT.',
    sizingEn: [
      'Verify NPSHa > NPSHr across minimum/runout flow and hot fluid vapor pressure',
      'Check parallel pump head-curve stability and minimum continuous stable flow bypass',
      'Confirm suction strainer pressure drop at dirty state and skid footprint clearances',
    ],
    sizingId: [
      'Verifikasi NPSHa > NPSHr pada aliran minimum hingga maksimum serta temperatur fluida panas',
      'Periksa stabilitas kurva pompa paralel dan kebutuhan jalur resirkulasi minimum-flow',
      'Hitung hilang tekan strainer saat kondisi kotor dan batas dimensi angkat skid',
    ],
    standards: 'API 610 / ISO 5199 · ASME B31.3 · ISA-75.01 · IEC 61439 · FAT',
    configEn: '2×100% Duty/Standby skid on fabricated structural I-beam baseplate with wired control panel.',
    configId: 'Konfigurasi 2×100% Duty/Standby di atas rangka I-beam lengkap dengan panel kontrol terpasang.',
    delivEn: ['P&ID and 3D GA layout drawings', 'Pump hydraulic & NPSH calculation sheet', 'I/O list, wiring schematic & FAT test protocol'],
    delivId: ['Gambar P&ID dan tata letak 3D GA', 'Lembar perhitungan hidraulik & NPSH', 'Daftar I/O, diagram wiring & prosedur uji FAT'],
    relatedProductIds: [
      'ind-centrifugal-pumps',
      'ind-multistage-pumps',
      'ind-strainers',
      'ind-check-valves',
      'ind-pneumatic-control-valves',
      'ind-psv',
      'ind-process-transmitters',
      'ind-vibration-sensors',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
    schematic: 'skid',
  },
  {
    id: 'sys-compressor-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Compressor Skid Packages',
    nameId: 'Paket Skid Kompresor (Compressor Skid Packages)',
    overviewEn:
      'Packaged rotary screw, reciprocating, or instrument air compression trains integrating knockout scrubbers, coolers, dryers, receivers, PSVs, and VFD load control.',
    overviewId:
      'Paket skid kompresor udara instrumen maupun gas proses lengkap dengan scrubber, cooler, pengering, tangki receiver, PSV, dan panel kontrol VFD.',
    funcEn:
      'Supplies compressed gas or dry, oil-free instrument air at regulated discharge pressure and dew point with automated surge/overpressure protection.',
    funcId:
      'Menyuplai gas bertekanan atau udara instrumen kering bebas oli dengan kontrol tekanan stabil serta proteksi tekanan dan temperatur otomatis.',
    appsEn: ['Instrument air & plant air utility stations', 'Fuel gas & process gas boosting skids', 'Nitrogen & pneumatic conveying packages'],
    appsId: ['Stasiun udara instrumen & udara pabrik', 'Skid booster gas bakar & gas proses', 'Paket generasi nitrogen & pneumatic conveying'],
    archEn:
      'Vibration-isolated skid housing dual/single compression train, inlet scrubber/filter, inter/after-cooler, moisture separator, air/gas receiver, stage PSVs, and PLC sequencer.',
    archId:
      'Rangka skid anti-vibrasi menampung kompresor, scrubber hisap, aftercooler, separator kondensat, receiver ASME, PSV tiap tahap, dan panel PLC.',
    equipEn: [
      'Rotary screw, reciprocating, or industrial air compressors (Layer 01)',
      'Gas separators, aftercoolers & lube-oil conditioning (Layer 02)',
      'Check/isolation valves, pressure control & stage PSVs (Layer 03)',
      'Dew-point, pressure, temperature & frame vibration sensors (Layer 04)',
    ],
    equipId: [
      'Kompresor rotary screw, reciprocating, atau udara industri (Lapisan 01)',
      'Separator gas, aftercooler & sistem pelumasan oli (Lapisan 02)',
      'Check valve, katup isolasi, control valve & PSV per stage (Lapisan 03)',
      'Sensor dew-point, tekanan, temperatur & vibrasi (Lapisan 04)',
    ],
    mechEn: 'Pulsation-damped suction/discharge flanges, automatic condensate drains, cooling water or air-blast louvers.',
    mechId: 'Flens hisap/tekan peredam pulsasi, saluran auto-drain kondensat & sambungan air pendingin.',
    instEn: 'Interstage P/T transmitters, scrubber high-level ESD, dew-point hygrometer & lube-pressure switches.',
    instId: 'Transmitter P/T antar-tahap, trip level tinggi scrubber, sensor dew-point & sakelar oli.',
    digEn: 'Master VFD compressor load-sharing controller with Modbus TCP / OPC UA energy & specific-power KPIs.',
    digId: 'Kontroler load-sharing VFD master dengan telemetri konsumsi daya (kW per Nm3/jam) ke SCADA.',
    sizingEn: [
      'Calculate adiabatic/polytropic power, discharge temperature & cooling duty',
      'Verify ISO 8573-1 air purity class and receiver buffer volume for peak demand',
      'Size PSV capacity for blocked-discharge and cooling-failure scenarios',
    ],
    sizingId: [
      'Hitung daya kompresi, temperatur tekan & beban pendinginan aftercooler',
      'Verifikasi kelas kemurnian udara ISO 8573-1 serta volume buffer tangki receiver',
      'Hitung kapasitas PSV untuk skenario saluran keluar tersumbat',
    ],
    standards: 'ISO 8573-1 · API 618/617 · ASME Sec. VIII · API 520',
    configEn: '1×100% or 2×100% compressor train with integrated dryer, receiver & master PLC cabinet.',
    configId: 'Rangkaian 1×100% atau 2×100% lengkap dengan dryer, receiver, dan panel kontrol terpadu.',
    delivEn: ['P&ID and mechanical skid layout', 'Compressor thermodynamic & PSV sizing summary', 'FAT & performance test dossier'],
    delivId: ['P&ID dan gambar tata letak skid', 'Ringkasan kalkulasi kompresor & PSV', 'Prosedur uji kinerja dan dokumentasi FAT'],
    relatedProductIds: [
      'ind-screw-compressors',
      'ind-reciprocating-compressors',
      'ind-industrial-air-compressors',
      'ind-separators',
      'ind-air-cooled-he',
      'ind-psv',
      'ind-vibration-sensors',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'compressor_air',
    schematic: 'compressor',
  },
  {
    id: 'sys-chemical-dosing-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Chemical Dosing Skids',
    nameId: 'Paket Skid Injeksi Kimia (Chemical Dosing Skids)',
    overviewEn:
      'Turnkey chemical storage, agitation, and precision metering skids integrating diaphragm dosing pumps, calibration pots, pulsation dampeners, PSVs, and flow-paced automation.',
    overviewId:
      'Paket skid penyimpanan, pengadukan, dan injeksi kimia presisi yang menggabungkan pompa dosing, gelas kalibrasi, pulsation dampener, PSV, dan kontrol otomatis.',
    funcEn:
      'Injects accurate chemical dosages into process headers proportionally to main stream flow or online analyzer feedback while containing spills and overpressure.',
    funcId:
      'Menginjeksikan dosis kimia secara akurat sesuai sinyal debit aliran utama atau analyzer online dengan proteksi tumpahan dan tekanan berlebih.',
    appsEn: ['Boiler & cooling tower chemical treatment', 'Water/wastewater coagulation & disinfection', 'Oil & gas corrosion/scale/demulsifier injection'],
    appsId: ['Pengolahan kimia air boiler & cooling tower', 'Koagulasi & disinfeksi pengolahan air limbah', 'Injeksi inhibitor korosi & demulsifier migas'],
    archEn:
      'Bunded SS316/coated containment skid supporting chemical tank/mixer, 2×100% API 675 dosing pumps, common calibration pot, dampeners, backpressure/PRV valves, and local PLC.',
    archId:
      'Rangka skid ber-bund (penampung tumpahan) dengan tangki/pengaduk, 2×100% pompa dosing API 675, gelas kalibrasi, dampener, PRV, dan panel kontrol.',
    equipEn: [
      'Chemical dosing diaphragm pumps (Layer 01)',
      'Suction Y-strainers & pulsation dampeners (Layer 02)',
      'Isolation ball valves, backpressure valves & liquid PRVs (Layer 03)',
      'Tank radar/magnetic level, calibration pot, flow switch & pH/ORP link (Layer 04)',
    ],
    equipId: [
      'Pompa dosing diafragma API 675 (Lapisan 01)',
      'Y-strainer hisap & pulsation dampener (Lapisan 02)',
      'Ball valve isolasi, backpressure valve & PRV cairan (Lapisan 03)',
      'Sensor level tangki, flow switch & koneksi analyzer pH/aliran (Lapisan 04)',
    ],
    mechEn: 'Containment bund drain, flanged injection quill tie-in, corrosion-matched PP/PVDF/SS316L piping.',
    mechId: 'Drain bak penampung, sambungan injection quill & perpipaan tahan korosi (PP/PVDF/SS316L).',
    instEn: 'Calibration column isolation, diaphragm-rupture pressure switches, tank low-level dry-run trips.',
    instId: 'Kolom kalibrasi, sakelar deteksi pecah diafragma & trip level tangki rendah.',
    digEn: '4–20 mA / Modbus RTU auto-pacing from main header flowmeter or pH/chlorine PID loop.',
    digId: 'Auto-pacing 4–20 mA / Modbus RTU mengikuti flowmeter header utama atau analyzer pH.',
    sizingEn: [
      'Match dosing pump turndown & pressure rating against maximum header backpressure',
      'Verify elastomer/wetted compatibility against chemical concentration & temperature',
      'Size pulsation dampener volume and relief line back to chemical tank suction side',
    ],
    sizingId: [
      'Sesuaikan rentang turndown dan tekanan kerja pompa dengan tekanan maksimum pipa proses',
      'Verifikasi kompatibilitas material basah dan elastomer terhadap bahan kimia',
      'Tentukan kapasitas dampener serta jalur pengembalian PRV ke tangki kimia',
    ],
    standards: 'API 675 · ASME B31.3 · NEMA 4X / Ex (where hazardous)',
    configEn: 'Duty/standby skid with optional day-tank, mixer & dual-pump manifold.',
    configId: 'Skid duty/standby dengan opsi tangki harian, mixer & manifold dua pompa.',
    delivEn: ['Dosing P&ID & chemical compatibility matrix', 'Skid dimensional GA & bund capacity check', 'Hydrostatic & stroke-calibration FAT report'],
    delivId: ['P&ID dosing & matriks kompatibilitas material', 'Gambar dimensi skid & verifikasi kapasitas bund', 'Laporan uji hidrostatik & kalibrasi langkah FAT'],
    relatedProductIds: [
      'ind-chemical-dosing-pumps',
      'ind-prv',
      'ind-conditioning-auxiliaries',
      'ind-ball-valves',
      'ind-level-instruments',
      'ind-analytical-instruments',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
    schematic: 'pump',
  },
  {
    id: 'sys-filtration-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Filtration Skids',
    nameId: 'Paket Skid Filtrasi & Separasi',
    overviewEn:
      'Dual-vessel duplex filtration and coalescing skid systems providing continuous particulate, mist, or water removal with automated backwash or changeover monitoring.',
    overviewId:
      'Paket skid filtrasi dua bejana (duplex) dan koalesensi untuk penyaringan partikulat maupun pemisahan air secara kontinu dengan pemantauan ΔP otomatis.',
    funcEn:
      'Maintains downstream fluid cleanliness targets continuously by allowing one filter train to be serviced or backwashed while the standby train carries full flow.',
    funcId:
      'Menjaga target kebersihan fluida secara terus-menerus sehingga satu jalur dapat dibersihkan/diganti sementara jalur cadangan tetap beroperasi penuh.',
    appsEn: ['RO pre-treatment & process water polishing', 'Diesel, lube oil & fuel gas coalescing skids', 'Amine, condensate & chemical feed straining'],
    appsId: ['Pra-filtrasi air RO & pemurnian air proses', 'Filtrasi bahan bakar, oli & koalesensi gas', 'Filtrasi kondensat, amina & umpan proses kimia'],
    archEn:
      'Structural skid supporting 2×100% ASME filter/coalescer vessels, linked changeover ball/butterfly valves, differential pressure transmitter, sample/vent drains, and PSV.',
    archId:
      'Rangka skid menopang 2×100% vessel filter/coalescer ASME, katup changeover, transmitter beda tekanan ΔP, jalur vent/drain & PSV.',
    equipEn: [
      'Auxiliary transfer/backwash pumps (where automatic) (Layer 01)',
      'Industrial cartridge/bag filters, duplex strainers & coalescing separators (Layer 02)',
      'Linked changeover isolation valves, drain valves & thermal/blocked PSVs (Layer 03)',
      'Differential pressure (ΔP) transmitter/switch, sight glass & liquid level interlock (Layer 04)',
    ],
    equipId: [
      'Pompa transfer/backwash jika otomatis (Lapisan 01)',
      'Filter cartridge/bag, duplex strainer & separator koalesensi (Lapisan 02)',
      'Katup isolasi changeover, katup drain & PSV pengaman bejana (Lapisan 03)',
      'Transmitter ΔP, indikator visual & interlock level cairan (Lapisan 04)',
    ],
    mechEn: 'ASME B16.5 inlet/outlet battery limits, swing-bolt davit vessel covers, closed drain header.',
    mechId: 'Sambungan flens inlet/outlet terpusat, penutup bejana mudah buka & header drain.',
    instEn: 'Differential pressure transmitter + local gauge across each train + high-interface level switch.',
    instId: 'Transmitter beda tekanan + gauge lokal di tiap bejana serta sakelar level kondensat.',
    digEn: 'PLC ΔP high alarm, automated backwash/auto-drain sequencing & filter-changeover tracking.',
    digId: 'Alarm ΔP tinggi ke PLC, kontrol otomatis backwash/drain & pencatatan siklus ganti filter.',
    sizingEn: [
      'Size vessel face velocity and dirt-holding capacity from solids load and viscosity',
      'Check maximum clean vs. dirty ΔP budget to protect downstream NPSHa or header pressure',
      'Verify micron efficiency (beta ratio) and chemical/thermal resistance of media',
    ],
    sizingId: [
      'Tentukan luas permukaan filter dari viskositas fluida dan beban kontaminan padatan',
      'Periksa batas ΔP bersih hingga kotor agar tidak menurunkan tekanan hilir secara berlebih',
      'Pastikan rating mikron dan kompatibilitas elemen filter terhadap fluida',
    ],
    standards: 'ASME Sec. VIII · ASME B31.3 · ISO 16889',
    configEn: '2×100% Duplex filter/coalescer skid or multi-housing self-cleaning skid.',
    configId: 'Skid duplex 2×100% atau skid filter self-cleaning multi-housing.',
    delivEn: ['Vessel ASME calculation & P&ID', 'Skid footprint & element replacement clearance drawing', 'Hydrotest & ΔP verification certificate'],
    delivId: ['Kalkulasi bejana tekan & P&ID', 'Gambar tata letak & ruang akses ganti elemen', 'Sertifikat uji hidrostatik & inspeksi FAT'],
    relatedProductIds: [
      'ind-industrial-filters',
      'ind-strainers',
      'ind-separators',
      'ind-ball-valves',
      'ind-pressure-instruments',
      'ind-process-transmitters',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'universal_equipment',
    schematic: 'filtration',
  },
  {
    id: 'sys-metering-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Metering Skids',
    nameId: 'Paket Skid Metering & Penurunan Tekanan (PRMS/Metering)',
    overviewEn:
      'High-accuracy liquid and gas metering skids (including Gas PRMS) combining upstream filtration, straight-run Coriolis/DP/ultrasonic meters, pressure control, ESD, and flow computers.',
    overviewId:
      'Paket skid metering cairan maupun gas presisi tinggi (termasuk PRMS gas) yang memadukan filtrasi hulu, flowmeter Coriolis/DP/ultrasonik, control valve, ESD, dan flow computer.',
    funcEn:
      'Ensures repeatable mass, volumetric, and energy measurement with regulated delivery pressure, prover/calibration connections, and overpressure safety interlocks.',
    funcId:
      'Menjamin akurasi pengukuran massa/volume/energi dengan kontrol tekanan stabil, jalur kalibrasi, dan sistem proteksi tekanan berlebih.',
    appsEn: ['Gas pressure reduction & metering stations (PRMS)', 'Fiscal / internal plant hydrocarbon & fuel transfer metering', 'Boiler fuel, steam & utility sub-metering skids'],
    appsId: ['Stasiun penurunan tekanan & metering gas (PRMS)', 'Metering transfer bahan bakar dan hidrokarbon', 'Metering distribusi uap, gas bakar & utilitas pabrik'],
    archEn:
      'Multi-run (duty + standby) skid with inlet filter-separator, active/monitor control valves or regulators, straight-run flowmeters, DBB isolation, PSV relief header, and RTU/flow computer.',
    archId:
      'Skid jalur ganda (duty + standby) dengan filter-separator hulu, control valve/regulator aktif-monitor, flowmeter dengan pipa lurus memadai, DBB, header PSV, dan panel RTU.',
    equipEn: [
      'Upstream coalescing separators & strainers (Layer 02)',
      'DBB ball/ESD shutdown valves, active/monitor control valves & PSVs (Layer 03)',
      'Coriolis/ultrasonic/DP flowmeters, P/T transmitters & flow computer/RTU (Layer 04)',
    ],
    equipId: [
      'Filter-separator koalesensi & strainer hulu (Lapisan 02)',
      'Katup DBB, ESD, control valve modulasi & header PSV (Lapisan 03)',
      'Flowmeter Coriolis/ultrasonik/DP, transmitter P/T & flow computer/RTU (Lapisan 04)',
    ],
    mechEn: 'Required upstream/downstream straight-run spools, master-meter prover tie-in, flare/vent header.',
    mechId: 'Panjang pipa lurus hulu/hilir terukur, sambungan kalibrasi master meter & header flare/vent.',
    instEn: 'Multi-variable P, T, and flow loops compensated dynamically per AGA/ISO standards.',
    instId: 'Transmitter P, T & flow terkompensasi dinamis sesuai standar perhitungan AGA/ISO.',
    digEn: 'Flow computer / RTU with Modbus TCP, DNP3, or OPC UA billing & diagnostic audit logs.',
    digId: 'Flow computer / RTU dengan protokol Modbus TCP, DNP3, atau OPC UA beserta log audit.',
    sizingEn: [
      'Verify flowmeter turndown ratio across seasonal minimum to peak hourly demand',
      'Check Joule-Thomson temperature drop across gas pressure letdown stages',
      'Size monitor-regulator & PSV for full failed-open upstream control valve flow',
    ],
    sizingId: [
      'Verifikasi rasio turndown flowmeter dari beban minimum hingga puncak',
      'Periksa penurunan suhu akibat efek Joule-Thomson pada penurunan tekanan gas',
      'Hitung kapasitas katup monitor dan PSV untuk skenario control valve gagal terbuka penuh',
    ],
    standards: 'AGA / ISO 5167 · ASME B31.3/B31.8 · API 520 · IEC 61508',
    configEn: 'Dual-stream (100% + 100%) metering & regulation skid with integrated RTU shelter/panel.',
    configId: 'Skid dua jalur (100% + 100%) lengkap dengan kabinet/panel flow computer & RTU.',
    delivEn: ['Metering P&ID & meter-run uncertainty budget', 'Valve Cv & PSV sizing calculations', 'Flow computer loop check & FAT dossier'],
    delivId: ['P&ID metering & analisis ketidakpastian ukur', 'Kalkulasi Cv katup & PSV', 'Uji loop flow computer dan dokumentasi FAT'],
    relatedProductIds: [
      'ind-flow-instruments',
      'ind-process-transmitters',
      'ind-pneumatic-control-valves',
      'ind-isolation-shutdown-valves',
      'ind-psv',
      'ind-separators',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'control_valve',
    schematic: 'instrument',
  },
  {
    id: 'sys-utility-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Utility Skid Packages',
    nameId: 'Paket Skid Utilitas Pabrik (Air, Steam, Lube, Cooling)',
    overviewEn:
      'Pre-engineered plant utility packages covering compressed air, lube-oil conditioning, closed-loop cooling, steam PRV/desuperheating, and water distribution skids.',
    overviewId:
      'Paket skid utilitas pabrik terrekayasa meliputi sistem udara tekan, konsol oli pelumas, pendingin tertutup, steam PRV, dan distribusi air proses.',
    funcEn:
      'Consolidates auxiliary plant utilities onto compact, serviceable skids ready for rapid site tie-in with reduced field piping and electrical installation time.',
    funcId:
      'Menyatukan sistem utilitas pendukung pabrik ke dalam modul kompak yang siap disambung cepat di lokasi dengan penghematan waktu instalasi lapangan.',
    appsEn: ['Gearbox & turbine API 614 lube-oil consoles', 'Steam pressure-reducing & condensate recovery skids', 'Plant instrument air, cooling water & washdown stations'],
    appsId: ['Konsol pelumasan gearbox & turbin API 614', 'Skid penurun tekanan uap & pemulihan kondensat', 'Stasiun udara instrumen, cooling water & utilitas air'],
    archEn:
      'Compact structural skid housing utility rotating machinery, heat exchanger/conditioning vessels, control/relief headers, and pre-wired MCC/PLC control box.',
    archId:
      'Rangka skid kompak memuat peralatan utilitas berputar, penukar panas/filter, header katup & PSV, serta panel MCC/PLC terpasang.',
    equipEn: [
      'Utility pumps, PD lube pumps, or rotary air compressors (Layer 01)',
      'Plate/shell-tube coolers, duplex filters, traps & tanks (Layer 02)',
      'Control valves, check valves, isolation valves & PSVs (Layer 03)',
      'P/T/L transmitters, flow switches & condition sensors (Layer 04)',
    ],
    equipId: [
      'Pompa utilitas, pompa oli PD, atau kompresor udara (Lapisan 01)',
      'Cooler plate/shell-tube, filter duplex, steam trap & tangki (Lapisan 02)',
      'Control valve, check valve, katup isolasi & PSV (Lapisan 03)',
      'Transmitter P/T/L, flow switch & sensor kondisi (Lapisan 04)',
    ],
    mechEn: 'Marked utility battery-limit flanges, lifting eyes, drip trays, and maintenance access corridors.',
    mechId: 'Flens battery-limit bertanda jelas, lifting eye, drip pan & ruang akses pemeliharaan.',
    instEn: 'Pre-wired terminal box with hardwired trip contacts and 4–20 mA process signals.',
    instId: 'Kotak terminasi siap sambung berisi sinyal trip pengaman serta 4–20 mA proses.',
    digEn: 'PLC HMI local monitoring with Modbus TCP / Ethernet-IP / OPC UA plant SCADA interface.',
    digId: 'HMI lokal di panel skid serta koneksi SCADA Modbus TCP / Ethernet-IP / OPC UA.',
    sizingEn: [
      'Establish utility peak vs. normal demand and standby redundancy expectations',
      'Check ambient site conditions, cooling water temperature & electrical supply voltage',
      'Verify transport envelope and crane lifting capacity at installation bay',
    ],
    sizingId: [
      'Tetapkan beban puncak vs. normal serta tingkat redundansi standby yang diinginkan',
      'Verifikasi kondisi ambien, suhu air pendingin & spesifikasi tegangan listrik pabrik',
      'Pastikan dimensi angkut dan kapasitas angkat crane di area instalasi',
    ],
    standards: 'ASME B31.3 · API 614 (lube) · IEC 61439 · FAT',
    configEn: 'Turnkey utility skid tailored to plant utility matrix and footprint.',
    configId: 'Paket skid utilitas turnkey disesuaikan kebutuhan matriks utilitas dan ruang pabrik.',
    delivEn: ['Utility P&ID & electrical load list', 'GA footprint & tie-in schedule', 'Operating & maintenance manual + FAT records'],
    delivId: ['P&ID utilitas & daftar beban listrik', 'Gambar tata letak & jadwal sambungan pipa', 'Buku panduan operasi/perawatan & laporan FAT'],
    relatedProductIds: [
      'ind-lubrication-systems',
      'ind-cooling-systems',
      'ind-industrial-air-compressors',
      'ind-plate-he',
      'ind-pneumatic-control-valves',
      'ind-process-transmitters',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'universal_equipment',
    schematic: 'skid',
  },
  {
    id: 'sys-custom-skids',
    categoryId: 'skid-packages',
    isSkidPackage: true,
    nameEn: 'Custom Engineered Skids',
    nameId: 'Skid Rekayasa Khusus (Custom Engineered Skids)',
    overviewEn:
      'Bespoke multi-discipline skid packages engineered from client P&IDs or process problems, uniting non-standard equipment, exotic alloys, hazardous-area panels, and full FAT.',
    overviewId:
      'Paket skid rekayasa khusus sesuai P&ID atau tantangan proses klien, mencakup peralatan khusus, material paduan tahan korosi, panel zona Ex, dan uji FAT lengkap.',
    funcEn:
      'Solves site-specific brownfield bottlenecks, harsh chemical/thermal envelopes, or space-constrained offshore/plant modules through single-responsibility engineering integration.',
    funcId:
      'Menyelesaikan bottleneck spesifik fasilitas eksisting, kondisi fluida korosif/suhu ekstrem, atau keterbatasan ruang instalasi dalam satu paket terintegrasi.',
    appsEn: ['Brownfield plant debottlenecking modules', 'Special chemical/polymer, oleochemical & mining reagent skids', 'Hazardous Zone 1 / Zone 2 modular process units'],
    appsId: ['Modul debottlenecking pabrik eksisting', 'Skid reagen khusus pertambangan, oleokimia & kimia', 'Modul proses area berbahaya Zona 1 / Zona 2'],
    archEn:
      'Fully custom structural skid integrating client-selected pumps/compressors, heat exchangers, filtration, SIL ESD/control valves, PSVs, and Ex-certified PLC/IIoT marshalling.',
    archId:
      'Struktur skid kustom yang menyatukan seluruh 4 lapisan peralatan, pemipaan paduan khusus, katup ESD/kontrol, PSV, serta panel kontrol/IIoT bersertifikat Ex.',
    equipEn: [
      'Application-specific rotating & motive units (Layer 01)',
      'Custom thermal exchangers, scrubbers & filters (Layer 02)',
      'Exotic-alloy isolation, modulating & SIL/PSV devices (Layer 03)',
      'Full process instrumentation, safety PLC & IIoT health suite (Layer 04)',
    ],
    equipId: [
      'Unit penggerak/pompa/kompresor khusus aplikasi (Lapisan 01)',
      'Heat exchanger, scrubber & filtrasi desain khusus (Lapisan 02)',
      'Katup isolasi/kontrol/ESD & PSV material khusus (Lapisan 03)',
      'Instrumentasi proses lengkap, PLC keselamatan & sensor IIoT (Lapisan 04)',
    ],
    mechEn: 'Custom tie-in nozzle orientation, pipe stress & thermal expansion analysis, NDE weld inspection.',
    mechId: 'Orientasi nozzle khusus, analisis tegangan pipa termal, serta inspeksi pengelasan NDT.',
    instEn: 'Redundant Ex ia / Ex d instrumentation, SIS emergency shutdown matrix & analytical sample loops.',
    instId: 'Instrumentasi Ex ia / Ex d redundan, matriks shutdown SIS & sistem sampel analitik.',
    digEn: 'Full digital twin readiness: HART diagnostics, PLC/SCADA historian tags & IIoT condition analytics.',
    digId: 'Kesiapan digital lengkap: diagnostik HART, tag historian SCADA & analitik kesehatan IIoT.',
    sizingEn: [
      'Perform full process simulation, hydraulic/thermal calculations & HAZOP/SIL check',
      'Validate structural lifting/transport FEM and pipe stress limits (ASME B31.3)',
      'Define complete Witness FAT matrix prior to site shipment',
    ],
    sizingId: [
      'Lakukan verifikasi proses, hidraulik/termal, serta tinjauan keselamatan HAZOP/SIL',
      'Pastikan kekuatan rangka angkat dan analisis tegangan pipa sesuai ASME B31.3',
      'Susun matriks uji Witness FAT menyeluruh sebelum pengiriman ke lokasi',
    ],
    standards: 'ASME B31.3 · ASME Sec. VIII · IEC 61508 · ATEX/IECEx · AWS D1.1',
    configEn: 'Engineered-to-order multi-layer modular skid built around client site constraints.',
    configId: 'Desain rekayasa khusus multi-lapisan sesuai batasan teknis dan lokasi klien.',
    delivEn: ['Multidisciplinary engineering dossier (Process, Mech, E&I)', '3D model review & stress/hydraulic reports', 'Complete QA/QC NDT & Witness FAT binder'],
    delivId: ['Dokumen rekayasa multidisiplin (Proses, Mekanikal, E&I)', 'Tinjauan model 3D & laporan kalkulasi', 'Dokumentasi QA/QC NDT & berita acara Witness FAT'],
    relatedProductIds: [
      'ind-centrifugal-pumps',
      'ind-shell-tube-he',
      'ind-industrial-filters',
      'ind-isolation-shutdown-valves',
      'ind-pneumatic-control-valves',
      'ind-psv',
      'ind-process-transmitters',
      'ind-online-cm-systems',
    ],
    relatedService: 'engineering-solutions',
    calculatorType: 'universal_equipment',
    schematic: 'skid',
  },

  // =========================================================================
  // 2. FLUID HANDLING SYSTEMS (4)
  // =========================================================================
  {
    id: 'sys-pumping-systems',
    categoryId: 'fluid-handling',
    isSkidPackage: false,
    nameEn: 'Pumping Systems',
    nameId: 'Sistem Pemompaan Terpadu (Pumping Systems)',
    overviewEn:
      'Complete engineered pumping stations uniting parallel/series pumps, suction headers, non-return protection, VFD drives, and hydraulic balancing.',
    overviewId:
      'Sistem stasiun pompa terpadu yang menyelaraskan pompa paralel/seri, header hisap, proteksi anti-arus balik, VFD, dan keseimbangan hidraulik sistem.',
    funcEn:
      'Matches pump head-flow curves accurately to system resistance curves to eliminate cavitation, throttling waste, and uneven parallel flow sharing.',
    funcId:
      'Menyelaraskan kurva head-debit pompa terhadap kurva resistansi sistem guna menghilangkan kavitasi, pemborosan throttling, dan ketidakseimbangan aliran paralel.',
    appsEn: ['Raw water intake & plant booster stations', 'Mine dewatering & slurry transport headers', 'Multi-pump cooling & process feed networks'],
    appsId: ['Stasiun intake air baku & booster pabrik', 'Sistem dewatering tambang & pemompaan slurry', 'Jaringan pompa multi-unit untuk pendingin & proses'],
    archEn:
      'Engineered suction manifold, NPSH-safe strainer/reducer geometry, pump-motor-VFD trains, non-slam check valves, minimum-flow protection, and header pressure/flow control.',
    archId:
      'Manifold hisap ramah-NPSH, rangkaian pompa-motor-VFD, check valve non-slam, proteksi aliran minimum, serta kendali tekanan/debit header.',
    equipEn: ['Centrifugal, vertical turbine, or submersible pumps', 'Suction strainers & eccentric reducers', 'Non-slam check & isolation valves', 'Pressure/flow transmitters & vibration sensors'],
    equipId: ['Pompa sentrifugal, vertical turbine, atau submersible', 'Strainer hisap & eccentric reducer', 'Check valve non-slam & katup isolasi', 'Transmitter P/F & sensor vibrasi'],
    mechEn: 'Low-velocity suction headers, proper straight-run spacing, pipe supports & expansion isolation.',
    mechId: 'Header hisap berkecepatan rendah, jarak lurus pipa memadai, tumpuan & isolasi getaran.',
    instEn: 'Suction/discharge pressure differential, header flowmeter & motor current / VFD feedback.',
    instId: 'Monitoring tekanan hisap/tekan, flowmeter header & beban arus motor/VFD.',
    digEn: 'VFD efficiency staging + online vibration/seal-temperature predictive monitoring.',
    digId: 'Kontrol staging efisiensi VFD + pemantauan prediktif vibrasi dan temperatur seal.',
    sizingEn: ['Verify static + friction head across min/max demand', 'Check VFD affinity savings vs. constant-speed throttling', 'Confirm surge/water-hammer protection on pump trip'],
    sizingId: ['Hitung head statis + gesekan dari beban minimum hingga puncak', 'Evaluasi penghematan daya VFD dibanding throttling', 'Pastikan proteksi water hammer saat pompa trip'],
    standards: 'HI 9.6.3 · API 610 · ISO 5199 · ASME B31.3',
    configEn: 'Engineered multi-pump station upgrade or greenfield pumping system package.',
    configId: 'Paket perancangan baru maupun modernisasi stasiun pompa multi-unit.',
    delivEn: ['System curve vs. pump curve analysis', 'Cavitation/NPSH & VFD energy audit', 'Piping & instrumentation hook-up package'],
    delivId: ['Analisis kurva sistem vs. kurva pompa', 'Audit kavitasi/NPSH & efisiensi energi VFD', 'Paket desain pemipaan dan instrumentasi'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-vertical-turbine-pumps', 'ind-submersible-pumps', 'ind-check-valves', 'ind-strainers', 'ind-vibration-sensors'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
    schematic: 'pump',
  },
  {
    id: 'sys-fluid-transfer',
    categoryId: 'fluid-handling',
    isSkidPackage: false,
    nameEn: 'Fluid Transfer Systems',
    nameId: 'Sistem Transfer Fluida Proses',
    overviewEn:
      'Safe liquid and viscous-product transfer systems linking storage tanks, loading/unloading bays, transfer pumps, meters, and automated shutdown valves.',
    overviewId:
      'Sistem transfer fluida proses dan cairan kental yang menghubungkan tangki penyimpanan, loading bay, pompa transfer, metering, dan katup shutdown.',
    funcEn:
      'Moves process fluids, chemicals, fuels, or high-viscosity feedstocks reliably between storage and process units with overfill, dry-run, and overpressure protection.',
    funcId:
      'Memindahkan cairan proses, kimia, bahan bakar, atau fluida kental antar tangki dan unit proses dengan proteksi overfill, dry-run, dan tekanan berlebih.',
    appsEn: ['Tank-to-tank & truck/barge loading/unloading', 'Palm oil, oleochemical & heavy fuel transfer', 'Hazardous solvent & chemical feed delivery'],
    appsId: ['Transfer antar tangki & loading/unloading truk/kapal', 'Transfer minyak sawit, oleokimia & fuel oil', 'Penyaluran bahan kimia dan pelarut proses'],
    archEn:
      'Tank suction isolation, strainer, centrifugal or PD transfer pump, mass/volumetric meter, automated SDV/check protection, and thermal/pressure relief.',
    archId:
      'Katup isolasi hisap tangki, strainer, pompa transfer sentrifugal/PD, flowmeter, katup ESD/check, dan pengaman tekanan/ekspansi.',
    equipEn: ['Centrifugal or positive displacement transfer pumps', 'Y/Basket strainers & thermal heating jackets', 'Ball/plug/check & ESD valves + PRVs', 'Flowmeters & tank high-level interlocks'],
    equipId: ['Pompa transfer sentrifugal atau PD', 'Strainer & pemanas viskositas (jika kental)', 'Ball/plug/check/ESD valve & PRV', 'Flowmeter & interlock level tangki'],
    mechEn: 'Vapor-lock prevention, heated/insulated viscous lines, grounded loading arms/hoses.',
    mechId: 'Pencegahan vapor-lock, insulasi/pemanas pipa fluida kental & grounding jalur transfer.',
    instEn: 'Batch flow totalizer, pump dry-run / low-level switch & high-discharge pressure trip.',
    instId: 'Totalizer aliran batch, sakelar dry-run / level rendah & trip tekanan tinggi.',
    digEn: 'Batch transfer logging, ESD permissives & automated custody/inventory reconciliation.',
    digId: 'Pencatatan volume transfer batch, interlock ESD & integrasi inventori tangki.',
    sizingEn: ['Evaluate viscosity at minimum ambient/start temperature', 'Verify line velocity and static electricity limits', 'Ensure relief return path for PD pumps'],
    sizingId: ['Evaluasi viskositas fluida pada suhu terendah operasi', 'Periksa kecepatan alir aman terhadap muatan statis', 'Pastikan jalur pengembalian PRV untuk pompa PD'],
    standards: 'ASME B31.3 · API 2003 (static) · API 676',
    configEn: 'Tank-to-process or loading-bay transfer train tailored to fluid properties.',
    configId: 'Rangkaian transfer tangki-ke-proses atau stasiun loading sesuai sifat fluida.',
    delivEn: ['Hydraulic line sizing & pump selection', 'Transfer interlock & ESD cause-and-effect matrix', 'Bill of materials for pumps, valves & meters'],
    delivId: ['Kalkulasi diameter pipa & pemilihan pompa', 'Matriks interlock ESD transfer', 'Daftar spesifikasi pompa, katup & meter'],
    relatedProductIds: ['ind-pd-pumps', 'ind-centrifugal-pumps', 'ind-plug-valves', 'ind-ball-valves', 'ind-flow-instruments', 'ind-prv'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
    schematic: 'pump',
  },
  {
    id: 'sys-circulation-systems',
    categoryId: 'fluid-handling',
    isSkidPackage: false,
    nameEn: 'Circulation Systems',
    nameId: 'Sistem Sirkulasi Tertutup & Proses',
    overviewEn:
      'Engineered closed-loop and header circulation systems balancing flow distribution, differential pressure control, degassing, and thermal stability across plant consumers.',
    overviewId:
      'Sistem sirkulasi tertutup maupun terbuka untuk menyeimbangkan distribusi aliran, tekanan diferensial, pembuangan udara, dan stabilitas suhu di berbagai pengguna pabrik.',
    funcEn:
      'Maintains continuous circulation velocity and balanced differential pressure across multiple parallel heat exchangers, jackets, or process rings.',
    funcId:
      'Menjaga kecepatan sirkulasi dan beda tekanan seimbang pada beberapa heat exchanger paralel, jaket reaktor, atau ring distribusi pabrik.',
    appsEn: ['Closed-loop chilled & tempered cooling water rings', 'Thermal oil & hot-water heating loops', 'Mechanical seal-barrier & chemical ring-main circulation'],
    appsId: ['Ring distribusi cooling water & chilled water', 'Loop sirkulasi thermal oil & air panas', 'Sirkuit pendingin/penghalang seal & ring kimia'],
    archEn:
      'Circulation pump header, expansion/cushion vessel, air/dirt separator, automatic ΔP bypass control valve, balancing valves, and branch flow/temp sensors.',
    archId:
      'Header pompa sirkulasi, tangki ekspansi, separator udara/kotoran, control valve bypass ΔP otomatis, serta sensor aliran & suhu cabang.',
    equipEn: ['Centrifugal / vertical turbine circulation pumps', 'Expansion tank, air separator & strainers', 'Differential pressure control & butterfly isolation valves', 'Flow & temperature instrumentation'],
    equipId: ['Pompa sirkulasi sentrifugal / vertical turbine', 'Tangki ekspansi, separator & strainer', 'Control valve ΔP & katup isolasi butterfly', 'Instrumen aliran & temperatur'],
    mechEn: 'Header balancing orifices/valves, high-point automatic air vents, expansion volume sizing.',
    mechId: 'Katup penyeimbang tiap cabang, air vent otomatis di titik tertinggi & tangki ekspansi.',
    instEn: 'Header ΔP transmitter driving VFD or bypass valve + branch RTDs.',
    instId: 'Transmitter ΔP header mengendalikan VFD/bypass + RTD tiap cabang.',
    digEn: 'Energy optimization via VFD ΔP-reset control & delta-T monitoring across heat users.',
    digId: 'Optimasi energi dengan kontrol VFD berbasis ΔP serta pemantauan selisih suhu (ΔT).',
    sizingEn: ['Calculate index-circuit pressure drop and total thermal expansion volume', 'Check minimum pump flow when user branches throttle shut'],
    sizingId: ['Hitung hilang tekan rangkaian terjauh dan volume ekspansi termal', 'Pastikan aliran minimum pompa saat katup cabang menutup'],
    standards: 'ASME B31.3 · ASHRAE / Industrial Hydraulic Guidelines',
    configEn: 'Primary/secondary or VFD variable-primary circulation header system.',
    configId: 'Sistem header sirkulasi primer-sekunder atau variabel VFD.',
    delivEn: ['Branch hydraulic balancing table', 'Expansion & pump VFD control philosophy', 'Equipment & instrumentation schedule'],
    delivId: ['Tabel penyeimbangan hidraulik cabang', 'Filosofi kontrol VFD & ekspansi', 'Jadwal spesifikasi peralatan & instrumen'],
    relatedProductIds: ['ind-centrifugal-pumps', 'ind-butterfly-valves', 'ind-pneumatic-control-valves', 'ind-cooling-systems', 'ind-temperature-instruments'],
    relatedService: 'engineering-solutions',
    calculatorType: 'pump_hydraulics',
    schematic: 'pump',
  },
  {
    id: 'sys-filtration-separation-systems',
    categoryId: 'fluid-handling',
    isSkidPackage: false,
    nameEn: 'Filtration & Separation Systems',
    nameId: 'Sistem Filtrasi & Separasi Multitahap',
    overviewEn:
      'Multi-stage solid-liquid and gas-liquid conditioning trains combining coarse strainers, cyclonic/coalescing separators, fine polishing filters, and automated drain/backwash controls.',
    overviewId:
      'Rangkaian pengondisian multi-tahap (padat-cair dan gas-cair) memadukan strainer kasar, separator siklonik/koalesensi, filter halus, dan kontrol drain/backwash otomatis.',
    funcEn:
      'Protects high-value rotating equipment, catalysts, heat exchangers, and membranes through staged contaminant removal with continuous differential-pressure visibility.',
    funcId:
      'Melindungi mesin berputar bernilai tinggi, katalis, heat exchanger, dan membran melalui pemisahan bertahap disertai pemantauan beda tekanan kontinu.',
    appsEn: ['Compressor gas scrubbing & condensate knockout', 'Turbine/gearbox oil purification & water removal', 'Process water, cooling side-stream & chemical polishing'],
    appsId: ['Scrubbing gas kompresor & pemisahan kondensat', 'Pemurnian oli pelumas turbin/gearbox', 'Filtrasi air proses, side-stream cooling & bahan kimia'],
    archEn:
      'Stage 1 coarse strainer/knockout -> Stage 2 coalescing separator -> Stage 3 fine cartridge/bag polishing -> automated ΔP monitoring and drain/backwash loop.',
    archId:
      'Tahap 1 strainer/knockout -> Tahap 2 separator koalesensi -> Tahap 3 filter halus -> pemantauan ΔP otomatis serta jalur drain/backwash.',
    equipEn: ['Duplex strainers & cyclonic/coalescing separators', 'Cartridge, bag, or self-cleaning filters', 'Automated drain valves, level switches & ΔP transmitters'],
    equipId: ['Duplex strainer & separator koalesensi', 'Filter cartridge, bag, atau self-cleaning', 'Katup drain otomatis, sensor level & transmitter ΔP'],
    mechEn: 'Stage-to-stage spooling, clean/dirty drain headers, PSV on blocked vessels.',
    mechId: 'Pemipaan antar-tahap, header drain bersih/kotor & PSV pengaman bejana.',
    instEn: 'Multi-stage ΔP transmitters, separator interface level control & turbidity/oil-in-water checks.',
    instId: 'Transmitter ΔP tiap tahap, kontrol level kondensat & pemantauan kualitas keluaran.',
    digEn: 'Condition-based filter element life tracking and high-ΔP maintenance dispatch alerts.',
    digId: 'Pelacakan masa pakai elemen berbasis tren ΔP untuk penjadwalan ganti filter.',
    sizingEn: ['Verify particle-size & droplet distribution', 'Maintain velocity limits inside coalescer cartridges', 'Check cumulative ΔP across all stages at dirty condition'],
    sizingId: ['Evaluasi distribusi ukuran partikel dan tetesan cairan', 'Jaga batas kecepatan alir elemen koalesensi', 'Hitung total ΔP gabungan saat kondisi kotor'],
    standards: 'ASME Sec. VIII · ISO 16889 · API 12J',
    configEn: 'Two- or three-stage staged filtration & separation train (manual or automated).',
    configId: 'Rangkaian filtrasi & separasi dua atau tiga tahap (manual atau otomatis).',
    delivEn: ['Stage-by-stage micron & separation guarantee matrix', 'System ΔP budget & vessel sizing notes', 'Instrumentation & drain control sequence'],
    delivId: ['Matriks efisiensi pemisahan tiap tahap', 'Anggaran ΔP sistem & ukuran bejana', 'Sekuens kontrol drain & instrumentasi'],
    relatedProductIds: ['ind-industrial-filters', 'ind-strainers', 'ind-separators', 'ind-lubrication-systems', 'ind-pressure-instruments', 'ind-level-instruments'],
    relatedService: 'engineering-solutions',
    calculatorType: 'universal_equipment',
    schematic: 'filtration',
  },

  // =========================================================================
  // 3. PROCESS & THERMAL SYSTEMS (3)
  // =========================================================================
  {
    id: 'sys-heat-transfer-systems',
    categoryId: 'process-thermal',
    isSkidPackage: false,
    nameEn: 'Heat Transfer Systems',
    nameId: 'Sistem Perpindahan Panas (Heat Transfer Systems)',
    overviewEn:
      'Integrated shell-and-tube or plate heat exchanger systems complete with temperature modulating control valves, bypass loops, steam traps, and thermal safety relief.',
    overviewId:
      'Sistem penukar panas shell-and-tube atau plate terintegrasi lengkap dengan control valve temperatur, jalur bypass, steam trap, dan pengaman ekspansi termal.',
    funcEn:
      'Transfers heating or cooling duty accurately between utility and process streams while preventing thermal shock, condensate waterlogging, and tube-side overpressure.',
    funcId:
      'Memindahkan beban panas secara akurat antara fluida utilitas dan proses sembari mencegah kejutan termal, genangan kondensat, dan tekanan berlebih.',
    appsEn: ['Steam-to-water/process heating stations', 'Process-to-process heat recovery trains', 'Oil, chemical & oleochemical temperature conditioning'],
    appsId: ['Stasiun pemanas uap-ke-proses / air panas', 'Pemulihan panas antar aliran proses', 'Pengaturan suhu minyak, kimia & oleokimia'],
    archEn:
      'Heat exchanger bank + upstream strainer + modulating steam/utility control valve + condensate removal/level control + inlet/outlet RTDs + thermal PSV.',
    archId:
      'Unit heat exchanger + strainer hulu + control valve modulasi uap/utilitas + pengembalian kondensat + sensor RTD & PSV termal.',
    equipEn: ['Shell & tube or plate heat exchangers', 'Modulating pneumatic/electric control valves', 'Strainers, steam traps & isolation valves', 'RTD temperature sensors & thermal PSVs'],
    equipId: ['Shell & tube atau plate heat exchanger', 'Control valve modulasi pneumatik/elektrik', 'Strainer, steam trap & katup isolasi', 'Sensor temperatur RTD & PSV termal'],
    mechEn: 'Thermal expansion accommodation, non-condensable air vents, condensate lift/pumping head.',
    mechId: 'Akomodasi ekspansi termal, vent gas tak terkondensasi & manajemen tekanan balik kondensat.',
    instEn: 'Cascade or PID temperature transmitters on outlet process stream + differential fouling ΔP.',
    instId: 'Transmitter temperatur PID di keluaran proses + pemantauan ΔP indikasi fouling.',
    digEn: 'Continuous heat-duty (kW) & overall U-value fouling trend calculation in plant historian.',
    digId: 'Perhitungan tren beban panas (kW) dan indikasi fouling (U-value) secara real-time.',
    sizingEn: ['Validate LMTD, temperature cross-over & fouling margin', 'Check stall condition on modulating steam exchangers', 'Size thermal relief PSV for blocked-in cold side'],
    sizingId: ['Verifikasi LMTD, potensi temperature cross & margin fouling', 'Cegah kondisi stall pada pemanas uap bertekanan rendah', 'Hitung PSV ekspansi termal bila sisi dingin terisolasi'],
    standards: 'TEMA · ASME Sec. VIII · API 662 · IEC 60534',
    configEn: 'Single or dual-duty heat exchange station with full control & condensate loop.',
    configId: 'Stasiun penukar panas tunggal atau ganda lengkap dengan loop kendali & kondensat.',
    delivEn: ['Thermal duty & LMTD sizing worksheet', 'Steam/condensate & control valve P&ID', 'Fouling monitoring & cleaning KPI setup'],
    delivId: ['Lembar kalkulasi beban termal & LMTD', 'P&ID sistem uap/kondensat & control valve', 'Panduan pemantauan fouling'],
    relatedProductIds: ['ind-shell-tube-he', 'ind-plate-he', 'ind-pneumatic-control-valves', 'ind-temperature-instruments', 'ind-psv', 'ind-conditioning-auxiliaries'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
    schematic: 'thermal',
  },
  {
    id: 'sys-industrial-cooling',
    categoryId: 'process-thermal',
    isSkidPackage: false,
    nameEn: 'Industrial Cooling Systems',
    nameId: 'Sistem Pendingin Industri (Industrial Cooling Systems)',
    overviewEn:
      'Closed-loop and dry/evaporative industrial cooling systems combining circulation pumps, plate or air-cooled exchangers, chemical dosing, and temperature control.',
    overviewId:
      'Sistem pendingin industri sirkuit tertutup maupun udara kering memadukan pompa sirkulasi, PHE/air-cooled exchanger, dosing kimia, dan kendali temperatur.',
    funcEn:
      'Maintains stable equipment and process coolant temperatures year-round while minimizing water loss, scaling, and pumping/fan power consumption.',
    funcId:
      'Menjaga temperatur pendingin mesin dan proses tetap stabil sepanjang tahun sembari menekan kehilangan air, kerak, serta konsumsi listrik pompa dan kipas.',
    appsEn: ['Closed cooling loops for compressors, VFDs & furnaces', 'Chilled/cooling water distribution & heat rejection', 'Mechanical seal & lube-oil cooling packages'],
    appsId: ['Sirkuit pendingin tertutup kompresor, VFD & tungku', 'Distribusi air pendingin & chiller pabrik', 'Pendinginan mechanical seal & oli pelumas'],
    archEn:
      'Treated closed loop (pumps + PHE or dry air cooler + expansion tank) isolated from open cooling tower or ambient air, governed by VFD fan/pump and 3-way mixing control.',
    archId:
      'Sirkuit tertutup bersih (pompa + PHE atau radiator udara + tangki ekspansi) terpisah dari air terbuka, diatur oleh VFD dan katup bypass.',
    equipEn: ['Centrifugal cooling pumps & closed cooling modules', 'Plate or air-cooled heat exchangers', 'Butterfly/control valves, strainers & conductivity/temp sensors'],
    equipId: ['Pompa pendingin & modul sistem pendingin', 'Plate atau air-cooled heat exchanger', 'Butterfly/control valve, strainer & sensor suhu/konduktivitas'],
    mechEn: 'Closed expansion vessel, auto-makeup & bleed control, corrosion-inhibited closed piping.',
    mechId: 'Tangki ekspansi tertutup, kontrol makeup/bleed otomatis & proteksi korosi.',
    instEn: 'Supply/return temperature pairs, loop pressure, flow switch & makeup conductivity monitoring.',
    instId: 'Sensor temperatur suplai/balik, tekanan sirkuit, flow switch & konduktivitas air.',
    digEn: 'VFD fan/pump speed trim based on approach temperature & cooling load KPI tracking.',
    digId: 'Pengaturan kecepatan VFD kipas/pompa mengikuti beban panas aktual.',
    sizingEn: ['Design against worst-case summer wet/dry bulb ambient', 'Verify glycol freeze/corrosion concentration impacts on heat transfer & pump head'],
    sizingId: ['Desain mengacu temperatur udara ambien maksimum lokasi', 'Perhitungkan pengaruh kadar glikol terhadap perpindahan panas dan viskositas'],
    standards: 'API 661 · TEMA · ASHRAE / ASME B31.3',
    configEn: 'Closed-loop pump + PHE/air-cooler + chemical/makeup control system.',
    configId: 'Sistem pendingin tertutup pompa + PHE/air-cooler + kontrol kualitas air.',
    delivEn: ['Heat rejection & coolant flow balance', 'Closed-loop P&ID & equipment sizing', 'Energy optimization & water-saving summary'],
    delivId: ['Neraca panas & debit air pendingin', 'P&ID sistem tertutup & ukuran peralatan', 'Ringkasan potensi efisiensi energi & air'],
    relatedProductIds: ['ind-cooling-systems', 'ind-air-cooled-he', 'ind-plate-he', 'ind-centrifugal-pumps', 'ind-butterfly-valves', 'ind-temperature-instruments'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
    schematic: 'thermal',
  },
  {
    id: 'sys-heating-thermal-systems',
    categoryId: 'process-thermal',
    isSkidPackage: false,
    nameEn: 'Heating & Thermal Conditioning Systems',
    nameId: 'Sistem Pemanasan & Pengondisian Termal',
    overviewEn:
      'Controlled process heating systems combining inline electric heaters, steam/thermal-oil heat exchangers, SCR/control modulation, and redundant over-temperature safety.',
    overviewId:
      'Sistem pemanasan proses terkendali menggabungkan heater elektrik inline, penukar panas uap/thermal oil, modulasi kontrol, dan pengaman suhu berlebih.',
    funcEn:
      'Delivers precise process outlet temperatures for heavy oils, gas preheating, and chemical reactors without coking, thermal degradation, or heater burnout.',
    funcId:
      'Menghasilkan suhu fluida keluar yang presisi untuk minyak berat, pemanasan gas, dan reaktor tanpa memicu kerak karbon (coking) maupun kerusakan elemen.',
    appsEn: ['Fuel gas superheating ahead of PRMS letdown', 'Palm oil, bitumen & heavy fuel oil viscosity heating', 'Reactor jacket & process fluid temperature ramping'],
    appsId: ['Pemanasan gas bakar sebelum penurunan tekanan PRMS', 'Pemanasan minyak sawit, bitumen & HFO penurun viskositas', 'Kontrol pemanasan jaket reaktor & fluida proses'],
    archEn:
      'Inline electric circulation heater or steam exchanger + flow-interlock switch + PID SCR/control valve + independent SIL/hardwired high-temperature trip + thermal PSV.',
    archId:
      'Heater sirkulasi elektrik atau penukar panas uap + sakelar aliran minimum + modulasi SCR/control valve + trip suhu tinggi independen + PSV.',
    equipEn: ['Thermal conditioning heaters & shell-and-tube exchangers', 'Electric/pneumatic modulating control valves', 'Duplex RTDs, flow switches, steam traps & thermal PSVs'],
    equipId: ['Pemanas termal & shell-and-tube heat exchanger', 'Control valve modulasi atau panel daya SCR', 'Sensor RTD ganda, flow switch, steam trap & PSV'],
    mechEn: 'Insulated piping/vessels, low-point drains, thermal expansion joints & relief headers.',
    mechId: 'Pipa dan bejana berinsulasi, drain bawah, expansion joint & header relief.',
    instEn: 'Process outlet RTD (control) + independent heater skin/tube high-limit RTD (TSHH safety trip).',
    instId: 'RTD kontrol keluaran proses + sensor batas aman independen TSHH di elemen pemanas.',
    digEn: 'PID ramp/soak temperature profiling, kW thermal tracking & heater element current diagnostics.',
    digId: 'Profil kontrol temperatur PID, pencatatan daya termal & diagnostik elemen pemanas.',
    sizingEn: ['Limit maximum heat-flux / watt density to fluid film temperature limit', 'Ensure minimum flow interlock prevents stagnant boiling/coking'],
    sizingId: ['Batasi kerapatan panas (watt density) di bawah suhu degradasi fluida', 'Pasang interlock aliran minimum untuk mencegah overheating lokal'],
    standards: 'ASME Sec. VIII · ASME B31.3 · IEC 60079 (Ex heaters)',
    configEn: 'Packaged thermal conditioning loop with independent control & safety trip layers.',
    configId: 'Paket sistem pemanasan terpadu dengan lapisan kontrol dan trip pengaman independen.',
    delivEn: ['Thermal duty & film-temperature safety check', 'Heating loop P&ID & SCR/valve control spec', 'Over-temperature safety interlock matrix'],
    delivId: ['Kalkulasi beban panas & batas suhu film', 'P&ID loop pemanas & spesifikasi kontrol', 'Matriks interlock pengaman suhu tinggi'],
    relatedProductIds: ['ind-thermal-conditioning', 'ind-shell-tube-he', 'ind-temperature-instruments', 'ind-globe-valves', 'ind-psv', 'ind-conditioning-auxiliaries'],
    relatedService: 'engineering-solutions',
    calculatorType: 'heat_exchanger',
    schematic: 'thermal',
  },

  // =========================================================================
  // 4. AUTOMATION & CONTROL SYSTEMS (4)
  // =========================================================================
  {
    id: 'sys-automated-valve-systems',
    categoryId: 'automation-control',
    isSkidPackage: false,
    nameEn: 'Automated Valve Systems',
    nameId: 'Sistem Katup Otomatis (Control & ESD Valve Systems)',
    overviewEn:
      'Integrated control and emergency shutdown valve assemblies pairing valve bodies, sized actuators, smart positioners, SIL solenoids, and instrument air conditioning.',
    overviewId:
      'Sistem katup otomatis lengkap meliputi bodi katup, aktuator terhitung torsinya, smart positioner, solenoid SIL, panel tubing, dan pengondisi udara instrumen.',
    funcEn:
      'Executes precise flow/pressure throttling or rapid fail-safe shutdown with standardized ISO mounting, verified breakaway torque margins, and digital valve diagnostics.',
    funcId:
      'Menjalankan modulasi aliran/tekanan secara presisi atau penutupan darurat fail-safe dengan torsi aktuator tervalidasi dan diagnostik digital katup.',
    appsEn: ['Automated pump/tank isolation & ESD manifolds', 'Severe-service modulating steam, gas & liquid loops', 'Manual-to-automated plant valve modernization'],
    appsId: ['Manifold isolasi otomatis & katup ESD tangki/pipa', 'Loop modulasi kontrol uap, gas & fluida proses', 'Modernisasi katup manual pabrik menjadi otomatis'],
    archEn:
      'Valve body (ball/butterfly/globe/V-ball) + engineered bracket/coupling + pneumatic/electric/hydraulic actuator + smart positioner or SIL solenoid hook-up panel.',
    archId:
      'Bodi katup + bracket/kopling ISO + aktuator pneumatik/elektrik/hidrolik + smart positioner atau panel hook-up solenoid SIL.',
    equipEn: ['Pneumatic/electric/hydraulic control & isolation valves', 'Actuators, limit switches, NAMUR solenoids & AFRs', 'HART / Fieldbus smart positioners'],
    equipId: ['Control valve & isolation/ESD valve', 'Aktuator, limit switch, solenoid NAMUR & AFR', 'Smart digital valve positioner HART / Fieldbus'],
    mechEn: 'ISO 5211/5210 coupling, SS316 air tubing, optional local air receiver accumulator for ESD.',
    mechId: 'Kopling standar ISO 5211/5210, tubing udara SS316 & tangki cadangan udara bila perlu.',
    instEn: '4–20 mA HART positioning + ZSO/ZSC open/close feedback + Partial Stroke Test capability.',
    instId: 'Kontrol 4–20 mA HART + umpan balik buka/tutup ZSO/ZSC + uji Partial Stroke.',
    digEn: 'Valve signature analytics tracking packing friction, deadband, and air supply health.',
    digId: 'Analitik profil katup untuk memantau gesekan packing, deadband, dan suplai udara.',
    sizingEn: ['Check Cv/FL/cavitation for control valves and breakaway torque safety factor for actuators', 'Verify fail-safe stroke timing and instrument air consumption'],
    sizingId: ['Hitung Cv serta potensi kavitasi pada control valve dan margin torsi aktuator', 'Verifikasi waktu gerak fail-safe dan kebutuhan udara instrumen'],
    standards: 'IEC 60534 · ISA-75.01 · ISO 5211 · IEC 61508 (SIL)',
    configEn: 'Factory-assembled, bench-calibrated valve + actuator + positioner/solenoid package.',
    configId: 'Paket katup + aktuator + positioner/solenoid terakit dan terkalibrasi sebelum kirim.',
    delivEn: ['Cv & actuator torque sizing calculation', 'Pneumatic/wiring hook-up schematic', 'Bench stroke & leakage test certificate'],
    delivId: ['Kalkulasi Cv & torsi aktuator', 'Diagram hook-up pneumatik & wiring', 'Sertifikat uji langkah & kekedapan'],
    relatedProductIds: ['ind-pneumatic-control-valves', 'ind-electric-control-valves', 'ind-hydraulic-actuated-valves', 'ind-isolation-shutdown-valves', 'ind-valve-actuators', 'ind-positioners'],
    relatedService: 'engineering-solutions',
    calculatorType: 'control_valve',
    schematic: 'control-valve',
  },
  {
    id: 'sys-process-control',
    categoryId: 'automation-control',
    isSkidPackage: false,
    nameEn: 'Process Control Systems',
    nameId: 'Sistem Kendali Proses (PLC / SCADA / PID Loops)',
    overviewEn:
      'Closed-loop process automation architectures integrating field transmitters, final control elements, PLC/RTU logic, HMI screens, and PID loop tuning.',
    overviewId:
      'Arsitektur otomasi kendali proses tertutup memadukan transmitter lapangan, elemen kontrol akhir, logika PLC/RTU, layar HMI, dan tuning loop PID.',
    funcEn:
      'Stabilizes critical plant variables (flow, pressure, level, temperature, pH) automatically, reducing operator manual intervention, off-spec product, and energy waste.',
    funcId:
      'Menjaga kestabilan variabel proses (aliran, tekanan, level, temperatur, pH) secara otomatis guna menekan intervensi manual, produk gagal, dan pemborosan energi.',
    appsEn: ['Boiler drum level & combustion trim loops', 'Separator pressure/level & chemical dosing loops', 'Multi-pump VFD sequencing & batch skid automation'],
    appsId: ['Loop level drum boiler & kontrol pembakaran', 'Kontrol tekanan/level separator & dosing kimia', 'Sekuens pompa VFD & otomasi skid batch'],
    archEn:
      'Field transmitters -> marshalling/I.S. barriers -> redundant/modular PLC/RTU -> VFD & control valve outputs -> local HMI & plant SCADA.',
    archId:
      'Transmitter lapangan -> panel terminasi/barrier -> PLC/RTU -> aktuator control valve & VFD -> HMI lokal dan SCADA pabrik.',
    equipEn: ['Process transmitters (F, P, L, T, Analytical)', 'Modulating control valves & VFD drives', 'PLC/HMI control cabinet & safety relays'],
    equipId: ['Transmitter proses (F, P, L, T, Analitik)', 'Control valve modulasi & penggerak VFD', 'Panel kontrol PLC/HMI & relai keselamatan'],
    mechEn: 'NEMA 4X / IP54-65 panel enclosure, gland plates, clean instrument power distribution.',
    mechId: 'Kabinet panel IP54/IP65 dengan jalur kabel instrumen dan distribusi daya terpisah.',
    instEn: 'Galvanically isolated 4–20 mA HART loops, NAMUR NE 43 fault detection, UPS backup.',
    instId: 'Loop 4–20 mA HART terisolasi, deteksi gangguan NAMUR NE 43 & cadangan daya UPS.',
    digEn: 'Structured OPC UA / Modbus TCP tag mapping into plant SCADA and time-series historians.',
    digId: 'Pemetaan tag OPC UA / Modbus TCP terstruktur menuju SCADA dan historian pabrik.',
    sizingEn: ['Define I/O count (AI/AO/DI/DO) with 20% spare capacity', 'Verify control-valve rangeability & transmitter response time match process dynamics'],
    sizingId: ['Tetapkan daftar I/O (AI/AO/DI/DO) dengan cadangan minimal 20%', 'Sesuaikan kecepatan respons transmitter & control valve dengan dinamika proses'],
    standards: 'IEC 61131-3 · ISA-88/95 · IEC 61439 · IEC 62443',
    configEn: 'Pre-programmed, FAT-simulated PLC/HMI panel integrated with skid or unit instrumentation.',
    configId: 'Panel PLC/HMI terprogram dan teruji simulasi FAT terhubung ke instrumen lapangan.',
    delivEn: ['Functional Design Specification (FDS) & Cause/Effect', 'Complete I/O list & panel wiring schematics', 'HMI graphics & PLC logic FAT checklist'],
    delivId: ['Dokumen FDS & Cause-and-Effect Matrix', 'Daftar I/O lengkap & diagram wiring panel', 'Tampilan HMI & protokol uji logika FAT'],
    relatedProductIds: ['ind-process-transmitters', 'ind-flow-instruments', 'ind-level-instruments', 'ind-temperature-instruments', 'ind-pneumatic-control-valves', 'ind-positioners'],
    relatedService: 'iiot-digitalization',
    calculatorType: 'control_valve',
    schematic: 'instrument',
  },
  {
    id: 'sys-instrumentation-control',
    categoryId: 'automation-control',
    isSkidPackage: false,
    nameEn: 'Instrumentation & Control Integration',
    nameId: 'Integrasi Instrumentasi & Sistem Kontrol',
    overviewEn:
      'End-to-end E&I engineering and field integration uniting process sensors, smart fieldbuses, junction boxes, calibration, and brownfield PLC/DCS hook-ups.',
    overviewId:
      'Rekayasa dan integrasi E&I menyeluruh yang menghubungkan instrumen proses, jaringan fieldbus cerdas, junction box, kalibrasi, dan koneksi ke PLC/DCS eksisting.',
    funcEn:
      'Bridges mechanical equipment and plant control rooms cleanly by eliminating signal incompatibility, grounding noise, missing manifolds, and undocumented loop wiring.',
    funcId:
      'Menghubungkan peralatan mekanikal ke ruang kontrol secara bersih dengan memastikan kesesuaian sinyal, pembumian, manifold, dan dokumentasi loop lengkap.',
    appsEn: ['Brownfield plant instrumentation upgrades', 'Skid-to-DCS marshalling & HART integration', 'Tank farm, utility header & wastewater sensor networks'],
    appsId: ['Upgrade instrumentasi pabrik eksisting', 'Integrasi sinyal paket skid ke DCS pabrik via HART', 'Jaringan sensor tangki, utilitas & IPAL'],
    archEn:
      'Primary sensing elements + 3/5-valve manifolds -> local field JBs -> intrinsically safe barriers / HART multiplexers -> plant PLC/DCS & Asset Management.',
    archId:
      'Elemen ukur + manifold -> junction box lapangan -> barrier Ex ia / multiplexer HART -> panel PLC/DCS dan sistem manajemen aset.',
    equipEn: ['P, T, F, L & analytical field instruments', 'Smart HART / Fieldbus / IO-Link instruments', 'Instrument valves, manifolds, tubing & JBs'],
    equipId: ['Instrumen proses P, T, F, L & analitik', 'Instrumen digital HART / Fieldbus / IO-Link', 'Manifold, tubing instrumen & junction box'],
    mechEn: 'Proper impulse-line slope, thermowell wake-frequency compliance, SS316 instrument stands.',
    mechId: 'Kemiringan pipa impuls yang benar, verifikasi thermowell & dudukan instrumen SS316.',
    instEn: 'Loop-checked 4–20 mA, HART 7, Modbus RS-485, or Foundation Fieldbus segment loading.',
    instId: 'Uji loop 4–20 mA, HART 7, Modbus RS-485, atau beban segmen Foundation Fieldbus.',
    digEn: 'Centralized device diagnostic harvesting (NE 107) without disturbing primary control signals.',
    digId: 'Pengumpulan diagnostik perangkat (NE 107) terpusat tanpa mengganggu loop kontrol utama.',
    sizingEn: ['Verify 24 VDC loop voltage drop & IS barrier compatibility', 'Validate straight pipe lengths and hazardous area Ex certifications'],
    sizingId: ['Hitung jatuh tegangan loop 24 VDC & kesesuaian barrier Ex', 'Pastikan panjang pipa lurus memadai dan sertifikasi zona bahaya tepat'],
    standards: 'ISA-5.1 · NAMUR NE 43/107 · IEC 60079 · IEC 61158',
    configEn: 'Complete E&I instrument index, datasheets, hook-ups, and marshalling integration.',
    configId: 'Paket lengkap indeks instrumen, datasheet, detail hook-up & integrasi terminasi.',
    delivEn: ['Instrument Index & ISA-20 datasheets', 'Loop diagrams & hook-up drawings', 'Pre-commissioning & loop-check records'],
    delivId: ['Indeks instrumen & datasheet ISA-20', 'Diagram loop & gambar hook-up pemasangan', 'Rekaman pre-commissioning & loop check'],
    relatedProductIds: ['ind-pressure-instruments', 'ind-temperature-instruments', 'ind-flow-instruments', 'ind-level-instruments', 'ind-analytical-instruments', 'ind-smart-field-instruments'],
    relatedService: 'iiot-digitalization',
    schematic: 'instrument',
  },
  {
    id: 'sys-digital-iiot-systems',
    categoryId: 'automation-control',
    isSkidPackage: false,
    nameEn: 'Digital Monitoring & IIoT Systems',
    nameId: 'Sistem Monitoring Digital & IIoT',
    overviewEn:
      'Vendor-neutral Industrial IoT and predictive monitoring architectures combining vibration/thermal/pressure/MCSA sensors, secure OT/IT gateways, and historian analytics.',
    overviewId:
      'Arsitektur Industrial IoT dan pemantauan prediktif netral-vendor menggabungkan sensor vibrasi/suhu/tekanan/MCSA, gateway OT/IT aman, dan analitik historian.',
    funcEn:
      'Transforms isolated machine health signals into contextualized condition trends and early maintenance alerts while maintaining strict separation from safety/control networks.',
    funcId:
      'Mengubah sinyal kondisi mesin yang terpisah menjadi tren analitik berkonteks proses dan peringatan pemeliharaan dini tanpa mengganggu jaringan kontrol OT.',
    appsEn: ['Rotating equipment fleet PdM (pumps, fans, gearboxes, compressors)', 'PLC/SCADA historian integration for OEE & energy KPIs', 'Remote unmanned skid telemetry & alarm escalation'],
    appsId: ['Pemantauan prediktif armada rotating equipment', 'Integrasi PLC/SCADA ke historian untuk OEE & energi', 'Telemetri skid jarak jauh & peringatan kondisi'],
    archEn:
      'Edge layer (wired/wireless vibration, temp, pressure, MCSA + HART/PLC read-only tap) -> secure edge gateway (TLS/diode) -> time-series historian & CMMS alerts.',
    archId:
      'Lapisan sensor & tap baca-saja PLC -> gateway edge aman terenkripsi -> time-series historian & integrasi notifikasi ke tim pemeliharaan.',
    equipEn: ['Triaxial vibration & temperature monitoring sensors', 'Dynamic pressure & online CBM systems', 'Smart HART/Fieldbus & wireless IIoT gateways'],
    equipId: ['Sensor vibrasi triaksial & suhu bearing', 'Sensor tekanan dinamis & sistem CBM online', 'Instrumen cerdas & gateway nirkabel IIoT'],
    mechEn: 'Stud-mounted sensor pads, IP66/68 wireless enclosures, Ex-certified field nodes where required.',
    mechId: 'Dudukan stud sensor, enclosure IP66/68 tahan cuaca & sertifikasi Ex bila di zona berbahaya.',
    instEn: 'Matched sampling rates (kHz for bearing FFT vs. seconds for process trends) & time synchronization.',
    instId: 'Penyesuaian frekuensi sampling (kHz untuk FFT bearing vs. detik untuk tren proses).',
    digEn: 'OPC UA, MQTT over TLS, REST/Historian connectors with IEC 62443 OT/IT network segmentation.',
    digId: 'Konektor OPC UA, MQTT TLS & historian dengan pemisahan jaringan OT/IT sesuai IEC 62443.',
    sizingEn: [
      'Map target asset failure modes before specifying sensor bandwidth or wireless duty cycle',
      'Separate Level 1 physical sensor measurements from Level 3 diagnostic inference',
      'Validate pilot ROI against actual maintenance & downtime baseline',
    ],
    sizingId: [
      'Petakan mode kegagalan aset sebelum menetapkan spesifikasi bandwidth sensor',
      'Pisahkan pembacaan fisik langsung dari kesimpulan analitik sebelum pembongkaran',
      'Uji kelayakan ROI pilot memakai data biaya pemeliharaan dan downtime nyata',
    ],
    standards: 'ISO 10816/20816 · API 670 · OPC UA · IEC 62443',
    configEn: 'Phased Phase-1 Pilot-to-Plant IIoT monitoring & historian architecture.',
    configId: 'Arsitektur monitoring IIoT & historian bertahap dari Pilot Tahap 1 hingga skala pabrik.',
    delivEn: ['Asset criticality & sensor mapping matrix', 'OT/IT network & cybersecurity architecture', 'Pilot KPI & TCO/ROI validation framework'],
    delivId: ['Matriks kekritisan aset & pemetaan sensor', 'Arsitektur jaringan OT/IT & keamanan siber', 'Kerangka validasi KPI pilot & TCO/ROI'],
    relatedProductIds: ['ind-vibration-sensors', 'ind-temperature-monitoring-sensors', 'ind-pressure-monitoring-sensors', 'ind-online-cm-systems', 'ind-smart-field-instruments', 'ind-iiot-monitoring-devices'],
    relatedService: 'iiot-digitalization',
    calculatorType: 'roi_tco',
    schematic: 'sensor-iiot',
  },
];

export const SYSTEM_SOLUTIONS: SystemSolution[] = SYSTEM_SEEDS.map(buildSystemSolution);

export const SKID_BLUEPRINTS: SkidReferenceBlueprint[] = [
  {
    id: 'bp-chemical-dosing',
    solutionId: 'sys-chemical-dosing-skids',
    name: {
      en: 'Chemical Injection & Polymer Dosing Skid',
      id: 'Paket Skid Injeksi Kimia & Dosing Polimer',
    },
    summary: {
      en: 'Duty/standby metering pumps with calibration pot, pulsation dampener, backpressure/PRV, tank radar, and PLC auto-pacing.',
      id: 'Pompa dosing duty/standby dengan gelas kalibrasi, dampener, backpressure/PRV, sensor level tangki, dan panel PLC auto-pacing.',
    },
    keyStandards: 'API 675 · ASME B31.3 · NEMA 4X',
    controlArchitecture: {
      en: '4–20 mA / Modbus RTU stroke & VFD pacing tied to main header flowmeter',
      id: 'Kontrol laju stroke & VFD 4–20 mA / Modbus RTU tersinkron ke flowmeter header utama',
    },
    includedProductIds: [
      'ind-chemical-dosing-pumps',
      'ind-strainers',
      'ind-conditioning-auxiliaries',
      'ind-ball-valves',
      'ind-prv',
      'ind-level-instruments',
      'ind-flow-instruments',
    ],
  },
  {
    id: 'bp-booster-vfd',
    solutionId: 'sys-pump-skids',
    name: {
      en: 'Booster Pumping & Flow Control Skid',
      id: 'Paket Skid Pompa Booster & Kontrol Aliran',
    },
    summary: {
      en: 'Multi-pump centrifugal header with duplex strainers, modulating control valve, check/isolation valves, transmitters, and IIoT vibration sensors.',
      id: 'Header multi-pompa sentrifugal lengkap dengan strainer duplex, control valve modulasi, transmitter tekanan, dan sensor vibrasi IIoT.',
    },
    keyStandards: 'API 610 / ISO 5199 · ISA-75.01 · ISO 20816',
    controlArchitecture: {
      en: 'PLC PID lead-lag VFD sequencing + HART positioner + OPC UA vibration telemetry',
      id: 'Sekuens PLC PID lead-lag VFD + positioner HART + telemetri vibrasi OPC UA',
    },
    includedProductIds: [
      'ind-centrifugal-pumps',
      'ind-strainers',
      'ind-check-valves',
      'ind-pneumatic-control-valves',
      'ind-psv',
      'ind-process-transmitters',
      'ind-vibration-sensors',
    ],
  },
  {
    id: 'bp-gas-prms',
    solutionId: 'sys-metering-skids',
    name: {
      en: 'Gas Pressure Reduction, Metering & Relief Skid (PRMS)',
      id: 'Paket Skid Penurun Tekanan Gas, Metering & Relief (PRMS)',
    },
    summary: {
      en: 'Dual-stream gas conditioning featuring coalescing separation, active/monitor control valves, SIL ESD shutdown valves, PSVs, and Coriolis/DP metering.',
      id: 'Sistem gas dua jalur dengan filtrasi koalesensi, control valve aktif/monitor, katup ESD SIL, header PSV, dan metering Coriolis/DP.',
    },
    keyStandards: 'ASME B31.8 · API 520/526 · IEC 61508',
    controlArchitecture: {
      en: 'Redundant flow computer/RTU with SIL ESD solenoid interlocks & HART diagnostics',
      id: 'Flow computer/RTU redundan dengan interlock solenoid ESD SIL & diagnostik digital HART',
    },
    includedProductIds: [
      'ind-separators',
      'ind-industrial-filters',
      'ind-isolation-shutdown-valves',
      'ind-pneumatic-control-valves',
      'ind-psv',
      'ind-flow-instruments',
      'ind-process-transmitters',
    ],
  },
  {
    id: 'bp-instrument-air',
    solutionId: 'sys-compressor-skids',
    name: {
      en: 'Packaged Instrument Air & Compression Skid',
      id: 'Paket Skid Kompresor Udara Instrumen Terintegrasi',
    },
    summary: {
      en: 'Rotary screw compression train with aftercooler, separator, fine filtration, ASME air receiver PSV, pressure/dew-point sensors, and energy telemetry.',
      id: 'Kompresor rotary screw lengkap dengan aftercooler, separator, filtrasi halus, PSV air receiver, sensor tekanan/dew-point, dan monitoring online.',
    },
    keyStandards: 'ISO 8573-1 · ASME Sec. VIII · API 520',
    controlArchitecture: {
      en: 'Master compressor VFD load-sharing + dew-point interlock + online power/vibration logging',
      id: 'Kontrol master load-sharing VFD + interlock dew-point + pencatatan vibrasi & daya',
    },
    includedProductIds: [
      'ind-industrial-air-compressors',
      'ind-air-cooled-he',
      'ind-separators',
      'ind-industrial-filters',
      'ind-psv',
      'ind-pressure-instruments',
      'ind-online-cm-systems',
    ],
  },
];
