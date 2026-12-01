export type AdvisoryMode = 'assistant' | 'advisor' | 'business' | 'integrated';
export type AccessTier = 'external' | 'internal_verified';
export type LanguagePreference = 'auto' | 'id' | 'en';
export type SiteLanguage = 'en' | 'id';
export type OutputFormat = 'standard' | 'whatsapp';
export type WorkspaceTab =
  | 'home'
  | 'about'
  | 'solutions'
  | 'products'
  | 'services'
  | 'service-detail'
  | 'industries'
  | 'projects'
  | 'resources'
  | 'technologies'
  | 'insights'
  | 'case-studies'
  | 'contact'
  | 'workspace'
  | 'digital-workspace'
  | 'calculators'
  | 'reports'
  | 'cases'
  | 'internal';

export type WorkspaceSectionId =
  | 'dashboard'
  | 'organizations'
  | 'plants'
  | 'assets'
  | 'operational-data'
  | 'consultations'
  | 'history'
  | 'projects'
  | 'documents'
  | 'reports'
  | 'calculators'
  | 'profile'
  | 'settings'
  | 'internal';

export const PALAPA_PLATFORM_URL = 'https://mr-palapa.ai.studio';

export type PalapaDomainId =
  | 'engineering'
  | 'technology'
  | 'reliability'
  | 'automation'
  | 'business'
  | 'research';

export type SolutionId =
  | 'engineering-solutions'
  | 'maintenance-reliability'
  | 'industrial-technology'
  | 'digitalization-iiot'
  | 'automation-control'
  | 'business-technical-advisory';

export type IndustrySlug =
  | 'mining-mineral'
  | 'oil-gas-petrochemical'
  | 'power-generation-energy'
  | 'cement-building-materials'
  | 'water-wastewater'
  | 'palm-oil-oleochemical'
  | 'fertilizer-chemical'
  | 'general-manufacturing';

export type TechnologyCategoryId =
  | 'condition-monitoring'
  | 'predictive-ai-analytics'
  | 'industrial-iot-digitalization'
  | 'smart-automation-control';

export type KnowledgeCategoryId =
  | 'industrial-insights'
  | 'engineering-knowledge'
  | 'maintenance-reliability'
  | 'technology-trends'
  | 'digital-transformation'
  | 'business-leadership'
  | 'research-case-studies';

export type ServiceModuleId =
  | 'technical-assistant'
  | 'business-advisory'
  | 'iiot-digitalization'
  | 'maintenance-reliability'
  | 'engineering-solutions';

export interface ServiceModuleMeta {
  id: ServiceModuleId;
  indexLabel: string;
  title: string;
  shortTitle: string;
  description: string;
  defaultMode: AdvisoryMode;
  workspaceWelcome: string;
  scope: string[];
  starterPrompts: { title: string; meta: string; industry: string; prompt: string }[];
}

export const SERVICE_MODULES: ServiceModuleMeta[] = [
  {
    id: 'technical-assistant',
    indexLabel: 'Domain 01',
    title: 'Engineering Intelligence',
    shortTitle: 'Engineering',
    description: 'Engineering consultation, troubleshooting & technical analysis.',
    defaultMode: 'assistant',
    workspaceWelcome:
      'Describe your equipment issue, operating parameters, or attach datasheets, P&ID excerpts, or nameplate photos. Mr. Palapa (PALAPA) identifies the relevant engineering domain automatically.',
    scope: [
      'Mechanical and rotating equipment',
      'Pumps, compressors, turbines and motors',
      'Valves, piping and flow control',
      'Instrumentation and control systems',
      'Electrical and power systems',
      'Process and plant engineering',
      'Industrial troubleshooting',
      'Engineering calculations and technical analysis',
    ],
    starterPrompts: [
      {
        title: 'Centrifugal Pump Cavitation & Seal Failure',
        meta: 'Mechanical · Hydraulics',
        industry: 'Chemical & Petrochemical',
        prompt:
          'Our centrifugal transfer pump handling hot process fluid at 85 C experiences recurring mechanical seal leaks every 6 weeks along with high-frequency vibration near the suction flange. Walk through possible root causes, required field measurements to verify NPSHa vs NPSHr, and practical corrective options.',
      },
      {
        title: 'Control Valve Hunting at Low Flow',
        meta: 'Instrumentation · Flow Control',
        industry: 'Chemical & Petrochemical',
        prompt:
          'Explain the engineering checks required when a globe control valve exhibits hunting at low flow (below 20% opening) in a steam heating loop, including Cv turndown ratio, installed characteristic, and actuator hysteresis considerations.',
      },
    ],
  },
  {
    id: 'business-advisory',
    indexLabel: 'Service 02',
    title: 'Business Advisory',
    shortTitle: 'Business Advisory',
    description: 'Business strategy, feasibility & commercial insights.',
    defaultMode: 'business',
    workspaceWelcome:
      'Share your investment scenario, technology budget, downtime baseline, or strategic commercial objective for transparent CAPEX, OPEX, ROI, and sensitivity analysis.',
    scope: [
      'Business strategy',
      'Market and opportunity analysis',
      'Business development',
      'Commercial evaluation',
      'Technical and commercial feasibility',
      'CAPEX and OPEX evaluation',
      'ROI and investment analysis',
      'Strategic business recommendations',
    ],
    starterPrompts: [
      {
        title: 'VFD Retrofit CAPEX/OPEX & TCO Evaluation',
        meta: 'Financial · Energy Economics',
        industry: 'Fertilizer',
        prompt:
          'Structure an executive CAPEX/OPEX and Total Cost of Ownership evaluation framework for retrofitting Variable Frequency Drives (VFDs) on three 250 kW cooling water pumps currently throttled by discharge valves.',
      },
      {
        title: 'Online Condition Monitoring Investment Feasibility',
        meta: 'Feasibility · Sensitivity Analysis',
        industry: 'Mining & Mineral Processing',
        prompt:
          'Evaluate the commercial feasibility of implementing online vibration monitoring across 10 critical rotating units, distinguishing cash maintenance savings from avoided production losses across conservative, moderate, and optimistic scenarios.',
      },
    ],
  },
  {
    id: 'iiot-digitalization',
    indexLabel: 'Service 03',
    title: 'IIoT & Digitalization',
    shortTitle: 'IIoT & Digitalization',
    description: 'Industrial IoT, automation & digital transformation.',
    defaultMode: 'integrated',
    workspaceWelcome:
      'Evaluate industrial sensor architectures, edge-to-cloud telemetry, PLC/SCADA integration, AI readiness, and phased digital transformation roadmaps.',
    scope: [
      'Industrial Internet of Things (IIoT)',
      'Smart monitoring systems',
      'Industrial sensors and connectivity',
      'Automation and control integration',
      'AI integration',
      'Digital transformation',
      'Industrial data analytics',
      'Smart factory and industrial intelligence',
    ],
    starterPrompts: [
      {
        title: 'Wireless Triaxial IIoT vs. Route-Based Monitoring',
        meta: 'IIoT · Architecture Evaluation',
        industry: 'Mining & Mineral Processing',
        prompt:
          'We operate 18 critical slurry and process pumps in a mineral concentrator plant. Evaluate the technical suitability, sensor limitations, and phased implementation roadmap for deploying wireless triaxial IIoT vibration and temperature sensors versus quarterly handheld route monitoring.',
      },
      {
        title: 'PLC/SCADA Historian Integration Roadmap',
        meta: 'Automation · Data Analytics',
        industry: 'General Manufacturing',
        prompt:
          'Outline a practical, low-risk architecture to stream existing PLC/SCADA process tags into a centralized industrial historian for OEE tracking and anomaly alerting without disrupting plant control networks.',
      },
    ],
  },
  {
    id: 'maintenance-reliability',
    indexLabel: 'Service 04',
    title: 'Maintenance & Reliability',
    shortTitle: 'Maintenance & Reliability',
    description: 'Asset reliability, maintenance strategy & performance.',
    defaultMode: 'advisor',
    workspaceWelcome:
      'Analyze chronic equipment failures, build Root Cause Analysis (RCA) hypotheses, optimize PM/CBM intervals, and prioritize asset health inspections.',
    scope: [
      'Maintenance strategy',
      'Reliability engineering',
      'Predictive and condition-based maintenance',
      'Preventive maintenance optimization',
      'Failure analysis and troubleshooting',
      'Asset performance management',
      'Root Cause Analysis (RCA)',
      'Equipment health assessment',
      'Maintenance cost optimization',
    ],
    starterPrompts: [
      {
        title: 'Slurry Pump High Vibration & Bearing Overheating',
        meta: 'Reliability · RCA & 5-Why',
        industry: 'Mining & Mineral Processing',
        prompt:
          'A critical centrifugal pump shows gradually increasing vibration, unstable discharge flow, gravel-like internal noise, and rising bearing temperature. Perform a preliminary engineering & RCA hypothesis assessment separating verified observations, assumptions, and field inspection priorities.',
      },
      {
        title: 'RCM-Based PM Optimization for Critical Motors',
        meta: 'Asset Strategy · CBM',
        industry: 'Cement',
        prompt:
          'Design a Reliability-Centered Maintenance (RCM) review checklist to transition medium-voltage kiln drive motors from time-based overhauls to condition-based monitoring.',
      },
    ],
  },
  {
    id: 'engineering-solutions',
    indexLabel: 'Service 05',
    title: 'Engineering Solutions',
    shortTitle: 'Engineering Solutions',
    description: 'System integration, engineering improvement & process optimization.',
    defaultMode: 'integrated',
    workspaceWelcome:
      'Develop integrated technical-commercial solutions combining hydraulic/process improvements, system upgrades, and structured implementation planning.',
    scope: [
      'Engineering improvement',
      'Industrial system integration',
      'Process optimization',
      'Equipment and system upgrades',
      'Technical solution development',
      'Industrial project support',
      'Engineering design coordination',
      'Technology implementation',
    ],
    starterPrompts: [
      {
        title: 'Process Bottleneck & Pumping System Upgrade',
        meta: 'System Integration · Process',
        industry: 'Oil & Gas',
        prompt:
          'Structure an integrated engineering improvement and implementation evaluation for debottlenecking a parallel cooling water pumping header experiencing uneven flow distribution and excessive throttling losses.',
      },
      {
        title: 'Plant Energy & Reliability Upgrade Roadmap',
        meta: 'Project Support · Implementation',
        industry: 'Power Generation & Energy',
        prompt:
          'Outline a phased engineering coordination plan—from baseline audit and pilot validation to plant-wide commissioning—for upgrading auxiliary rotating equipment controls.',
      },
    ],
  },
];

export const REPORT_TYPES = [
  'Technical Advisory Report',
  'Engineering Troubleshooting Report',
  'Equipment Condition Assessment Report',
  'Failure Analysis Report',
  'Maintenance & Reliability Assessment',
  'Technology Evaluation Report',
  'Technical & Business Feasibility Report',
  'Industrial Technology Investment Report',
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

export const INDUSTRY_VERTICALS = [
  'Mining & Mineral Processing',
  'Smelting & Metallurgy',
  'Oil & Gas',
  'Power Generation & Energy',
  'Cement',
  'Fertilizer',
  'Chemical & Petrochemical',
  'Oleochemical',
  'Palm Oil Processing',
  'Water & Wastewater Treatment',
  'General Manufacturing',
] as const;

export const ADVISORY_MODES: {
  id: AdvisoryMode;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'integrated',
    label: 'Integrated Advisory',
    shortLabel: 'Integrated',
    description: 'Combines engineering analysis, technology evaluation, and business impact.',
  },
  {
    id: 'assistant',
    label: 'Mode 1 · Technical Assistant',
    shortLabel: 'Assistant',
    description: 'Engineering concepts, equipment specs, calculations, and troubleshooting.',
  },
  {
    id: 'advisor',
    label: 'Mode 2 · Technical Advisor',
    shortLabel: 'Advisor',
    description: 'RCA, FMEA/RCM reliability, failure analysis, and technology selection.',
  },
  {
    id: 'business',
    label: 'Mode 3 · Business & Strategic',
    shortLabel: 'Business',
    description: 'CAPEX/OPEX, ROI/NPV/TCO business cases, and strategic evaluation.',
  },
];

export interface AttachmentItem {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  data: string; // base64 without prefix
  previewUrl?: string;
}

export interface AdvisoryMessage {
  id: string;
  sessionId: string;
  ownerId: string;
  role: 'user' | 'advisor';
  content: string;
  mode: AdvisoryMode;
  attachmentName?: string;
  createdAtMs: number;
}

export interface AdvisorySession {
  id: string;
  ownerId: string;
  title: string;
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  accessTier: AccessTier;
  messageCount: number;
  lastMessagePreview: string;
  orgId?: string;
  plantId?: string;
  assetId?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export type AssessmentType =
  | 'pump_hydraulics'
  | 'compressor_air'
  | 'control_valve'
  | 'psv_relief'
  | 'heat_exchanger'
  | 'universal_equipment'
  | 'roi_tco';

export const ASSESSMENT_TYPE_LABELS: Record<AssessmentType, string> = {
  pump_hydraulics: 'Pump Hydraulics & Energy',
  compressor_air: 'Compressor & Blower Power',
  control_valve: 'Control Valve (Cv) Sizing',
  psv_relief: 'PSV Relief (API 520)',
  heat_exchanger: 'Heat Exchanger (LMTD)',
  universal_equipment: 'Universal / Skid Load',
  roi_tco: 'CAPEX / ROI / NPV / TCO',
};

export interface PumpCalcInputs {
  flowRateM3h: number;
  totalHeadM: number;
  specificGravity: number;
  pumpEfficiencyPct: number;
  motorEfficiencyPct: number;
  upgradedEfficiencyPct: number;
  operatingHoursPerYear: number;
  electricityTariffUsd: number;
}

export interface PumpCalcOutputs {
  hydraulicPowerKw: number;
  shaftPowerKw: number;
  electricalPowerKw: number;
  specificEnergyKwhPerM3: number;
  annualEnergyKwh: number;
  annualEnergyCostUsd: number;
  upgradedElectricalPowerKw: number;
  annualEnergySavingsKwh: number;
  annualCostSavingsUsd: number;
}

export interface CompressorCalcInputs {
  flowRateNm3h: number;
  suctionPressureBara: number;
  dischargePressureBara: number;
  suctionTempC: number;
  gasGammaK: number;
  stages: number;
  isentropicEffPct: number;
  mechMotorEffPct: number;
  operatingHoursPerYear: number;
  electricityTariffUsd: number;
}

export interface CompressorCalcOutputs {
  overallCompressionRatio: number;
  stageCompressionRatio: number;
  actualSuctionFlowM3h: number;
  isentropicPowerKw: number;
  shaftPowerKw: number;
  electricalPowerKw: number;
  estStageDischargeTempC: number;
  specificPowerKwPerNm3Min: number;
  annualEnergyKwh: number;
  annualEnergyCostUsd: number;
}

export interface ControlValveCalcInputs {
  serviceFluid: 'liquid' | 'gas';
  flowRate: number;
  inletPressureBarg: number;
  outletPressureBarg: number;
  fluidSgOrMw: number;
  operatingTempC: number;
  ratedValveCv: number;
  pipeIdMm: number;
}

export interface ControlValveCalcOutputs {
  deltaPBar: number;
  pressureDropRatioX: number;
  expansionFactorY: number;
  requiredCv: number;
  requiredKv: number;
  valveOpeningPctOfRatedCv: number;
  pipeVelocityMs: number;
  sizingStatus: string;
}

export interface PsvCalcInputs {
  fluidPhase: 'gas' | 'liquid';
  relievingFlow: number;
  setPressureBarg: number;
  overpressurePct: number;
  backpressureBarg: number;
  relievingTempC: number;
  mwOrSg: number;
  gasKappaK: number;
  compressibilityZ: number;
}

export interface PsvCalcOutputs {
  relievingPressureBara: number;
  deltaPBar: number;
  backpressurePctOfSet: number;
  requiredAreaMm2: number;
  recommendedOrificeCode: string;
  recommendedOrificeAreaMm2: number;
  orificeMarginPct: number;
}

export interface HeatExchangerCalcInputs {
  flowType: 'counter' | 'parallel';
  hotFlowKgh: number;
  hotCpKjKgK: number;
  hotInC: number;
  hotOutC: number;
  coldInC: number;
  coldOutC: number;
  coldCpKjKgK: number;
  overallUWm2K: number;
  designMarginPct: number;
}

export interface HeatExchangerCalcOutputs {
  heatDutyKw: number;
  requiredColdFlowKgh: number;
  dt1C: number;
  dt2C: number;
  lmtdC: number;
  cleanAreaM2: number;
  designAreaM2: number;
  tempCrossValid: boolean;
}

export interface UniversalEquipCalcInputs {
  equipmentLabel: string;
  unitCount: number;
  ratedPowerPerUnitKw: number;
  loadFactorPct: number;
  driveEfficiencyPct: number;
  auxControlLoadKw: number;
  operatingHoursPerYear: number;
  electricityTariffUsd: number;
  annualMaintenanceUsd: number;
}

export interface UniversalEquipCalcOutputs {
  totalNameplateKw: number;
  activeProcessKw: number;
  totalElectricalDrawKw: number;
  dailyEnergyKwh: number;
  annualEnergyKwh: number;
  annualElectricityCostUsd: number;
  totalAnnualOperatingCostUsd: number;
}

export interface RoiCalcInputs {
  initialCapexUsd: number;
  baselineAnnualOpexUsd: number;
  annualEnergySavingsUsd: number;
  annualMaintenanceSavingsUsd: number;
  annualDowntimeReductionUsd: number;
  projectYears: number;
  discountRatePct: number;
  salvageValueUsd: number;
}

export interface RoiCalcOutputs {
  totalAnnualBenefitUsd: number;
  simplePaybackYears: number;
  npvUsd: number;
  irrPct: number | null;
  totalRoiPct: number;
  baselineTcoUsd: number;
  proposedTcoUsd: number;
  netTcoSavingsUsd: number;
  yearlyCumulativeCashFlow: { year: number; cumulativeUsd: number }[];
}

export interface EngineeringAssessment {
  id: string;
  ownerId: string;
  title: string;
  type: AssessmentType;
  industry: string;
  summaryMetric: string;
  inputs: Record<string, number | string>;
  outputs: Record<string, number | string>;
  orgId?: string;
  plantId?: string;
  assetId?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export type InternalBriefCategory =
  | 'market_intelligence'
  | 'account_research'
  | 'proposal_prep'
  | 'competitive_intel'
  | 'partnership_strategy';

export interface InternalBrief {
  id: string;
  authorId: string;
  title: string;
  category: InternalBriefCategory;
  targetIndustry: string;
  content: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface VerifiedCallerInfo {
  authenticated: boolean;
  uid: string | null;
  email: string | null;
  emailVerified: boolean;
  accessTier: AccessTier;
  isAdmin: boolean;
}

export interface ReportSectionDraft {
  heading: string;
  body: string;
}

export interface ComposedReportDraft {
  title: string;
  executiveSummary: string;
  missingInformation: string[];
  sections: ReportSectionDraft[];
  disclaimer: string;
}

export interface FormalReportRecord {
  id: string;
  ownerId: string;
  reportNumber: string;
  title: string;
  reportType: string;
  industry: string;
  clientName: string;
  version: string;
  documentStatus: string;
  executiveSummary: string;
  deliveryStatus: 'pdf_ready' | 'emailed' | 'draft';
  orgId?: string;
  plantId?: string;
  assetId?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

// --- Enterprise VALNUSA + PALAPA MVP Domain Models ---

export type EnterpriseRole =
  | 'org_admin'
  | 'plant_manager'
  | 'engineer'
  | 'operator'
  | 'viewer';

export type DocumentAccessLevel =
  | 'org_all'
  | 'engineering_plus'
  | 'restricted_confidential';

export type ConfidentialAiPolicy = 'redact_restricted' | 'block_all_external';

export interface OrganizationRecord {
  id: string;
  orgId: string;
  name: string;
  code: string;
  industry: string;
  country: string;
  ownerUid: string;
  memberUids: string[];
  isDemo: boolean;
  aiExternalTransferAllowed: boolean;
  confidentialAiPolicy: ConfidentialAiPolicy;
  status: 'active' | 'suspended';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface UserRoleRecord {
  id: string;
  orgId: string;
  uid: string;
  displayLabel: string;
  role: EnterpriseRole;
  status: 'active' | 'revoked';
  grantedBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PlantFacilityRecord {
  id: string;
  orgId: string;
  memberUids: string[];
  code: string;
  name: string;
  location: string;
  sector: string;
  operatingStatus: 'operational' | 'turnaround' | 'commissioning' | 'standby';
  description: string;
  isDemo: boolean;
  createdBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface IndustrialAssetRecord {
  id: string;
  orgId: string;
  plantId: string;
  memberUids: string[];
  assetTag: string;
  name: string;
  category: string;
  equipmentType: string;
  manufacturerModel: string;
  criticality: 'critical' | 'essential' | 'standard';
  conditionStatus: 'normal' | 'attention' | 'warning' | 'offline';
  designSpecs: Record<string, string | number>;
  serviceMedium: string;
  notes: string;
  isDemo: boolean;
  createdBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface OperationalRecordItem {
  id: string;
  orgId: string;
  plantId: string;
  assetId: string;
  memberUids: string[];
  recordType: 'inspection_log' | 'operating_reading' | 'maintenance_event' | 'process_note';
  sourceLabel: 'sample_simulated' | 'manual_field_entry';
  isSimulated: boolean;
  observedAt: string;
  summary: string;
  metrics: Record<string, string | number>;
  severity: 'normal' | 'attention' | 'warning';
  recordedBy: string;
  createdAtMs: number;
}

export interface TechnicalDocumentRecord {
  id: string;
  orgId: string;
  plantId?: string;
  assetId?: string;
  memberUids: string[];
  title: string;
  docType: 'datasheet' | 'sop' | 'rca_summary' | 'inspection_report' | 'commercial_restricted';
  accessLevel: DocumentAccessLevel;
  aiShareable: boolean;
  summary: string;
  isDemo: boolean;
  createdBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AuditLogRecord {
  id: string;
  orgId: string;
  actorUid: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: 'allowed' | 'denied' | 'redacted';
  details: string;
  createdAtMs: number;
}

export interface EnterpriseActiveSelection {
  organizationId: string | null;
  plantId: string | null;
  assetId: string | null;
}

export interface EnterpriseOverviewPayload {
  organization: OrganizationRecord;
  membership: UserRoleRecord;
  plants: PlantFacilityRecord[];
  assets: IndustrialAssetRecord[];
  operationalRecords: OperationalRecordItem[];
  documents: TechnicalDocumentRecord[];
  blockedRestrictedDocCount: number;
}

export interface MrPalapaPanelTarget {
  isOpen: boolean;
  organizationId?: string | null;
  plantId?: string | null;
  assetId?: string | null;
  promptSeed?: string;
  contextTitle?: string;
}

