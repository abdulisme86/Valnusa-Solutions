import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calculator, Save } from 'lucide-react';
import {
  ASSESSMENT_TYPE_LABELS,
  INDUSTRY_VERTICALS,
  type AssessmentType,
  type CompressorCalcInputs,
  type CompressorCalcOutputs,
  type ControlValveCalcInputs,
  type ControlValveCalcOutputs,
  type HeatExchangerCalcInputs,
  type HeatExchangerCalcOutputs,
  type PsvCalcInputs,
  type PsvCalcOutputs,
  type PumpCalcInputs,
  type PumpCalcOutputs,
  type RoiCalcInputs,
  type RoiCalcOutputs,
  type UniversalEquipCalcInputs,
  type UniversalEquipCalcOutputs,
} from '../types/vtba';

interface EngineeringCalculatorsProps {
  industry: string;
  isAuthenticated: boolean;
  initialCalculatorType?: AssessmentType;
  onSendToAdvisor: (contextTitle: string, contextSummary: string, suggestedIndustry: string) => void;
  onSaveAssessment: (payload: {
    title: string;
    type: AssessmentType;
    industry: string;
    summaryMetric: string;
    inputs: Record<string, number | string>;
    outputs: Record<string, number | string>;
  }) => Promise<void>;
}

const DEFAULT_TITLES: Record<AssessmentType, string> = {
  pump_hydraulics: 'Cooling Water Pump VFD Retrofit',
  compressor_air: 'Plant Instrument Air Compressor Sizing',
  control_valve: 'Process Flow Control Valve Cv Sizing',
  psv_relief: 'Process Vessel PSV Orifice Screening',
  heat_exchanger: 'Shell & Tube Heat Exchanger Thermal Duty',
  universal_equipment: 'Integrated Process Skid Power & OPEX',
  roi_tco: 'Industrial Upgrade CAPEX / ROI / TCO Scenario',
};

const API_526_ORIFICES: { code: string; areaMm2: number }[] = [
  { code: 'D', areaMm2: 71 },
  { code: 'E', areaMm2: 126 },
  { code: 'F', areaMm2: 198 },
  { code: 'G', areaMm2: 325 },
  { code: 'H', areaMm2: 506 },
  { code: 'J', areaMm2: 830 },
  { code: 'K', areaMm2: 1186 },
  { code: 'L', areaMm2: 1841 },
  { code: 'M', areaMm2: 2323 },
  { code: 'N', areaMm2: 2800 },
  { code: 'P', areaMm2: 4116 },
  { code: 'Q', areaMm2: 7129 },
  { code: 'R', areaMm2: 10323 },
  { code: 'T', areaMm2: 16774 },
];

function computePumpHydraulics(inp: PumpCalcInputs): PumpCalcOutputs {
  const rho = 1000 * Math.max(0.1, inp.specificGravity);
  const g = 9.81;
  const etaP = Math.max(0.05, Math.min(0.98, inp.pumpEfficiencyPct / 100));
  const etaM = Math.max(0.1, Math.min(0.99, inp.motorEfficiencyPct / 100));
  const etaUp = Math.max(0.05, Math.min(0.98, inp.upgradedEfficiencyPct / 100));

  const hydraulicPowerKw = (rho * g * inp.flowRateM3h * inp.totalHeadM) / 3_600_000;
  const shaftPowerKw = hydraulicPowerKw / etaP;
  const electricalPowerKw = shaftPowerKw / etaM;
  const specificEnergyKwhPerM3 =
    inp.flowRateM3h > 0 ? electricalPowerKw / inp.flowRateM3h : 0;
  const annualEnergyKwh = electricalPowerKw * inp.operatingHoursPerYear;
  const annualEnergyCostUsd = annualEnergyKwh * inp.electricityTariffUsd;

  const upgradedElectricalPowerKw = hydraulicPowerKw / (etaUp * etaM);
  const annualEnergySavingsKwh = Math.max(
    0,
    (electricalPowerKw - upgradedElectricalPowerKw) * inp.operatingHoursPerYear
  );
  const annualCostSavingsUsd = annualEnergySavingsKwh * inp.electricityTariffUsd;

  return {
    hydraulicPowerKw,
    shaftPowerKw,
    electricalPowerKw,
    specificEnergyKwhPerM3,
    annualEnergyKwh,
    annualEnergyCostUsd,
    upgradedElectricalPowerKw,
    annualEnergySavingsKwh,
    annualCostSavingsUsd,
  };
}

function computeCompressorPower(inp: CompressorCalcInputs): CompressorCalcOutputs {
  const p1 = Math.max(0.1, inp.suctionPressureBara);
  const p2 = Math.max(p1, inp.dischargePressureBara);
  const t1K = Math.max(150, inp.suctionTempC + 273.15);
  const k = Math.max(1.05, Math.min(1.67, inp.gasGammaK));
  const stages = Math.max(1, Math.min(4, Math.round(inp.stages)));
  const etaIs = Math.max(0.2, Math.min(0.95, inp.isentropicEffPct / 100));
  const etaMech = Math.max(0.2, Math.min(0.99, inp.mechMotorEffPct / 100));

  const overallCompressionRatio = p2 / p1;
  const stageCompressionRatio = Math.pow(overallCompressionRatio, 1 / stages);
  const actualSuctionFlowM3h =
    Math.max(0, inp.flowRateNm3h) * (1.01325 / p1) * (t1K / 273.15);
  const q1M3s = actualSuctionFlowM3h / 3600;
  const p1Kpa = p1 * 100;

  const exp = (k - 1) / k;
  const isentropicPowerKw =
    stages * (k / (k - 1)) * p1Kpa * q1M3s * (Math.pow(stageCompressionRatio, exp) - 1);
  const shaftPowerKw = isentropicPowerKw / etaIs;
  const electricalPowerKw = shaftPowerKw / etaMech;
  const estStageDischargeTempC =
    t1K * (1 + (Math.pow(stageCompressionRatio, exp) - 1) / etaIs) - 273.15;
  const specificPowerKwPerNm3Min =
    inp.flowRateNm3h > 0 ? electricalPowerKw / (inp.flowRateNm3h / 60) : 0;
  const annualEnergyKwh = electricalPowerKw * Math.max(0, inp.operatingHoursPerYear);
  const annualEnergyCostUsd = annualEnergyKwh * Math.max(0, inp.electricityTariffUsd);

  return {
    overallCompressionRatio,
    stageCompressionRatio,
    actualSuctionFlowM3h,
    isentropicPowerKw,
    shaftPowerKw,
    electricalPowerKw,
    estStageDischargeTempC,
    specificPowerKwPerNm3Min,
    annualEnergyKwh,
    annualEnergyCostUsd,
  };
}

function computeControlValveCv(inp: ControlValveCalcInputs): ControlValveCalcOutputs {
  const p1Bara = Math.max(0.2, inp.inletPressureBarg + 1.01325);
  const p2Bara = Math.max(0.1, inp.outletPressureBarg + 1.01325);
  const deltaPBar = Math.max(0.01, p1Bara - p2Bara);
  const pressureDropRatioX = deltaPBar / p1Bara;
  const tK = Math.max(150, inp.operatingTempC + 273.15);
  const flow = Math.max(0, inp.flowRate);
  const pipeIdM = Math.max(0.01, inp.pipeIdMm / 1000);
  const pipeAreaM2 = Math.PI * Math.pow(pipeIdM / 2, 2);

  let requiredCv = 0;
  let expansionFactorY = 1;
  let pipeVelocityMs = 0;

  if (inp.serviceFluid === 'liquid') {
    const sg = Math.max(0.2, inp.fluidSgOrMw);
    requiredCv = 1.156 * flow * Math.sqrt(sg / deltaPBar);
    pipeVelocityMs = flow / (3600 * pipeAreaM2);
  } else {
    const mw = Math.max(2, inp.fluidSgOrMw);
    const gf = mw / 28.964;
    const xEffective = Math.min(pressureDropRatioX, 0.7);
    expansionFactorY = Math.max(0.667, 1 - pressureDropRatioX / (3 * 0.7));
    requiredCv =
      flow > 0 && xEffective > 0
        ? flow / (393.9 * p1Bara * expansionFactorY * Math.sqrt(xEffective / (gf * tK)))
        : 0;
    const actualOutFlowM3h = flow * (1.01325 / p2Bara) * (tK / 273.15);
    pipeVelocityMs = actualOutFlowM3h / (3600 * pipeAreaM2);
  }

  const requiredKv = requiredCv * 0.865;
  const valveOpeningPctOfRatedCv =
    inp.ratedValveCv > 0 ? (requiredCv / inp.ratedValveCv) * 100 : 0;

  let sizingStatus = 'Optimal control band (25%–80% rated Cv)';
  if (p2Bara >= p1Bara) {
    sizingStatus = 'Check pressures: P1 must exceed P2';
  } else if (valveOpeningPctOfRatedCv > 85) {
    sizingStatus = 'Undersized valve: >85% rated Cv';
  } else if (valveOpeningPctOfRatedCv < 20) {
    sizingStatus = 'Oversized valve: <20% rated Cv (poor rangeability)';
  } else if (inp.serviceFluid === 'gas' && pressureDropRatioX > 0.5) {
    sizingStatus = 'High ΔP/P1 (>0.5): verify choked flow & noise';
  }

  return {
    deltaPBar,
    pressureDropRatioX,
    expansionFactorY,
    requiredCv,
    requiredKv,
    valveOpeningPctOfRatedCv,
    pipeVelocityMs,
    sizingStatus,
  };
}

function computePsvSizing(inp: PsvCalcInputs): PsvCalcOutputs {
  const setG = Math.max(0.2, inp.setPressureBarg);
  const overPct = Math.max(0, inp.overpressurePct);
  const backG = Math.max(0, inp.backpressureBarg);

  const relievingPressureBara = setG * (1 + overPct / 100) + 1.01325;
  const backBara = backG + 1.01325;
  const deltaPBar = Math.max(0.05, relievingPressureBara - backBara);
  const backpressurePctOfSet = (backG / setG) * 100;

  let requiredAreaMm2 = 0;
  if (inp.fluidPhase === 'gas') {
    const k = Math.max(1.05, Math.min(1.67, inp.gasKappaK));
    const mw = Math.max(2, inp.mwOrSg);
    const z = Math.max(0.2, Math.min(1.2, inp.compressibilityZ));
    const tK = Math.max(150, inp.relievingTempC + 273.15);
    const p1Kpa = relievingPressureBara * 100;
    const cFactor =
      0.03948 * Math.sqrt(k * Math.pow(2 / (k + 1), (k + 1) / (k - 1)));
    const kd = 0.975;
    requiredAreaMm2 =
      (Math.max(0, inp.relievingFlow) / (cFactor * kd * p1Kpa)) *
      Math.sqrt((tK * z) / mw);
  } else {
    const sg = Math.max(0.2, inp.mwOrSg);
    const qLmin = (Math.max(0, inp.relievingFlow) * 1000) / 60;
    const dpKpa = deltaPBar * 100;
    const kd = 0.65;
    requiredAreaMm2 = (11.78 * qLmin) / (kd * 1.0) * Math.sqrt(sg / dpKpa);
  }

  const matched =
    API_526_ORIFICES.find((o) => o.areaMm2 >= requiredAreaMm2) ||
    API_526_ORIFICES[API_526_ORIFICES.length - 1];
  const orificeMarginPct =
    requiredAreaMm2 > 0
      ? ((matched.areaMm2 - requiredAreaMm2) / requiredAreaMm2) * 100
      : 0;

  return {
    relievingPressureBara,
    deltaPBar,
    backpressurePctOfSet,
    requiredAreaMm2,
    recommendedOrificeCode:
      requiredAreaMm2 > API_526_ORIFICES[API_526_ORIFICES.length - 1].areaMm2
        ? 'Multi-PSV (>T)'
        : matched.code,
    recommendedOrificeAreaMm2: matched.areaMm2,
    orificeMarginPct,
  };
}

function computeHeatExchanger(inp: HeatExchangerCalcInputs): HeatExchangerCalcOutputs {
  const deltaTHot = Math.max(0, inp.hotInC - inp.hotOutC);
  const deltaTCold = Math.max(0.1, inp.coldOutC - inp.coldInC);
  const heatDutyKw = (Math.max(0, inp.hotFlowKgh) * Math.max(0.1, inp.hotCpKjKgK) * deltaTHot) / 3600;
  const requiredColdFlowKgh = (heatDutyKw * 3600) / (Math.max(0.1, inp.coldCpKjKgK) * deltaTCold);

  const dt1C =
    inp.flowType === 'counter' ? inp.hotInC - inp.coldOutC : inp.hotInC - inp.coldInC;
  const dt2C =
    inp.flowType === 'counter' ? inp.hotOutC - inp.coldInC : inp.hotOutC - inp.coldOutC;
  const tempCrossValid = dt1C > 0 && dt2C > 0 && inp.hotInC > inp.hotOutC && inp.coldOutC > inp.coldInC;

  let lmtdC = 0;
  if (tempCrossValid) {
    lmtdC =
      Math.abs(dt1C - dt2C) < 1e-3
        ? (dt1C + dt2C) / 2
        : (dt1C - dt2C) / Math.log(dt1C / dt2C);
  }

  const u = Math.max(10, inp.overallUWm2K);
  const cleanAreaM2 = tempCrossValid && lmtdC > 0 ? (heatDutyKw * 1000) / (u * lmtdC) : 0;
  const designAreaM2 = cleanAreaM2 * (1 + Math.max(0, inp.designMarginPct) / 100);

  return {
    heatDutyKw,
    requiredColdFlowKgh,
    dt1C,
    dt2C,
    lmtdC,
    cleanAreaM2,
    designAreaM2,
    tempCrossValid,
  };
}

function computeUniversalEquipment(inp: UniversalEquipCalcInputs): UniversalEquipCalcOutputs {
  const units = Math.max(1, inp.unitCount);
  const totalNameplateKw = units * Math.max(0, inp.ratedPowerPerUnitKw);
  const activeProcessKw = totalNameplateKw * (Math.max(0, Math.min(120, inp.loadFactorPct)) / 100);
  const eta = Math.max(0.1, Math.min(0.99, inp.driveEfficiencyPct / 100));
  const totalElectricalDrawKw = activeProcessKw / eta + Math.max(0, inp.auxControlLoadKw);
  const annualEnergyKwh = totalElectricalDrawKw * Math.max(0, inp.operatingHoursPerYear);
  const dailyEnergyKwh = annualEnergyKwh / 365;
  const annualElectricityCostUsd = annualEnergyKwh * Math.max(0, inp.electricityTariffUsd);
  const totalAnnualOperatingCostUsd =
    annualElectricityCostUsd + Math.max(0, inp.annualMaintenanceUsd);

  return {
    totalNameplateKw,
    activeProcessKw,
    totalElectricalDrawKw,
    dailyEnergyKwh,
    annualEnergyKwh,
    annualElectricityCostUsd,
    totalAnnualOperatingCostUsd,
  };
}

function computeIrr(cashFlows: number[]): number | null {
  let hasPos = false;
  let hasNeg = false;
  for (const cf of cashFlows) {
    if (cf > 0) hasPos = true;
    if (cf < 0) hasNeg = true;
  }
  if (!hasPos || !hasNeg) return null;

  let low = -0.95;
  let high = 5.0;
  const npvAt = (r: number) =>
    cashFlows.reduce((acc, cf, idx) => acc + cf / Math.pow(1 + r, idx), 0);

  let fLow = npvAt(low);
  const fHigh = npvAt(high);
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1e-4) return mid * 100;
    if (fLow * fMid <= 0) {
      high = mid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }
  return ((low + high) / 2) * 100;
}

function computeRoiAnalysis(inp: RoiCalcInputs): RoiCalcOutputs {
  const years = Math.max(1, Math.min(25, Math.round(inp.projectYears)));
  const r = Math.max(0, inp.discountRatePct / 100);
  const totalAnnualBenefitUsd =
    inp.annualEnergySavingsUsd +
    inp.annualMaintenanceSavingsUsd +
    inp.annualDowntimeReductionUsd;

  const simplePaybackYears =
    totalAnnualBenefitUsd > 0 ? inp.initialCapexUsd / totalAnnualBenefitUsd : Infinity;

  const cashFlows: number[] = [-inp.initialCapexUsd];
  let npvUsd = -inp.initialCapexUsd;
  const yearlyCumulativeCashFlow: { year: number; cumulativeUsd: number }[] = [
    { year: 0, cumulativeUsd: -inp.initialCapexUsd },
  ];

  let runningCumulative = -inp.initialCapexUsd;
  for (let y = 1; y <= years; y++) {
    const cf = totalAnnualBenefitUsd + (y === years ? inp.salvageValueUsd : 0);
    cashFlows.push(cf);
    npvUsd += cf / Math.pow(1 + r, y);
    runningCumulative += cf;
    yearlyCumulativeCashFlow.push({ year: y, cumulativeUsd: runningCumulative });
  }

  const irrPct = computeIrr(cashFlows);
  const totalUndiscountedBenefit = totalAnnualBenefitUsd * years + inp.salvageValueUsd;
  const totalRoiPct =
    inp.initialCapexUsd > 0
      ? ((totalUndiscountedBenefit - inp.initialCapexUsd) / inp.initialCapexUsd) * 100
      : 0;

  const baselineTcoUsd = inp.baselineAnnualOpexUsd * years;
  const proposedAnnualOpex = Math.max(0, inp.baselineAnnualOpexUsd - totalAnnualBenefitUsd);
  const proposedTcoUsd = inp.initialCapexUsd + proposedAnnualOpex * years - inp.salvageValueUsd;
  const netTcoSavingsUsd = baselineTcoUsd - proposedTcoUsd;

  return {
    totalAnnualBenefitUsd,
    simplePaybackYears,
    npvUsd,
    irrPct,
    totalRoiPct,
    baselineTcoUsd,
    proposedTcoUsd,
    netTcoSavingsUsd,
    yearlyCumulativeCashFlow,
  };
}

const CALCULATOR_TABS: { id: AssessmentType; shortLabel: string; category: string }[] = [
  { id: 'pump_hydraulics', shortLabel: 'Pump Hydraulics', category: 'Rotating' },
  { id: 'compressor_air', shortLabel: 'Compressor & Air', category: 'Rotating' },
  { id: 'control_valve', shortLabel: 'Control Valve (Cv)', category: 'Valves & Flow' },
  { id: 'psv_relief', shortLabel: 'PSV Relief (API 520)', category: 'Safety Valves' },
  { id: 'heat_exchanger', shortLabel: 'Heat Exchanger', category: 'Thermal' },
  { id: 'universal_equipment', shortLabel: 'Universal / Skid Load', category: 'All Equipment & Skids' },
  { id: 'roi_tco', shortLabel: 'CAPEX / ROI / NPV / TCO', category: 'Financial' },
];

export const EngineeringCalculators: React.FC<EngineeringCalculatorsProps> = ({
  industry: defaultIndustry,
  isAuthenticated,
  initialCalculatorType,
  onSendToAdvisor,
  onSaveAssessment,
}) => {
  const [activeCalc, setActiveCalc] = useState<AssessmentType>(
    initialCalculatorType || 'pump_hydraulics'
  );
  const [calcIndustry, setCalcIndustry] = useState(defaultIndustry);
  const [assessmentTitle, setAssessmentTitle] = useState(
    DEFAULT_TITLES[initialCalculatorType || 'pump_hydraulics']
  );
  const [isCustomTitle, setIsCustomTitle] = useState(false);

  useEffect(() => {
    if (!initialCalculatorType) return;
    setActiveCalc(initialCalculatorType);
    if (!isCustomTitle) {
      setAssessmentTitle(DEFAULT_TITLES[initialCalculatorType]);
    }
  }, [initialCalculatorType, isCustomTitle]);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const [pumpInputs, setPumpInputs] = useState<PumpCalcInputs>({
    flowRateM3h: 180,
    totalHeadM: 48,
    specificGravity: 1.0,
    pumpEfficiencyPct: 68,
    motorEfficiencyPct: 93,
    upgradedEfficiencyPct: 79,
    operatingHoursPerYear: 7200,
    electricityTariffUsd: 0.11,
  });

  const [compInputs, setCompInputs] = useState<CompressorCalcInputs>({
    flowRateNm3h: 1200,
    suctionPressureBara: 1.013,
    dischargePressureBara: 8.0,
    suctionTempC: 30,
    gasGammaK: 1.4,
    stages: 2,
    isentropicEffPct: 78,
    mechMotorEffPct: 92,
    operatingHoursPerYear: 7200,
    electricityTariffUsd: 0.11,
  });

  const [valveInputs, setValveInputs] = useState<ControlValveCalcInputs>({
    serviceFluid: 'liquid',
    flowRate: 120,
    inletPressureBarg: 6.5,
    outletPressureBarg: 4.0,
    fluidSgOrMw: 1.0,
    operatingTempC: 40,
    ratedValveCv: 120,
    pipeIdMm: 102.3,
  });

  const [psvInputs, setPsvInputs] = useState<PsvCalcInputs>({
    fluidPhase: 'gas',
    relievingFlow: 5000,
    setPressureBarg: 12.0,
    overpressurePct: 10,
    backpressureBarg: 0.5,
    relievingTempC: 80,
    mwOrSg: 28.97,
    gasKappaK: 1.35,
    compressibilityZ: 0.98,
  });

  const [hxInputs, setHxInputs] = useState<HeatExchangerCalcInputs>({
    flowType: 'counter',
    hotFlowKgh: 24000,
    hotCpKjKgK: 3.85,
    hotInC: 135,
    hotOutC: 85,
    coldInC: 32,
    coldOutC: 62,
    coldCpKjKgK: 4.18,
    overallUWm2K: 650,
    designMarginPct: 15,
  });

  const [univInputs, setUnivInputs] = useState<UniversalEquipCalcInputs>({
    equipmentLabel: 'RO + Chemical Dosing Skid Package',
    unitCount: 2,
    ratedPowerPerUnitKw: 37,
    loadFactorPct: 75,
    driveEfficiencyPct: 91,
    auxControlLoadKw: 2.5,
    operatingHoursPerYear: 7200,
    electricityTariffUsd: 0.11,
    annualMaintenanceUsd: 4200,
  });

  const [roiInputs, setRoiInputs] = useState<RoiCalcInputs>({
    initialCapexUsd: 48000,
    baselineAnnualOpexUsd: 62000,
    annualEnergySavingsUsd: 14500,
    annualMaintenanceSavingsUsd: 7800,
    annualDowntimeReductionUsd: 12000,
    projectYears: 5,
    discountRatePct: 10,
    salvageValueUsd: 3500,
  });

  const pumpOutputs = useMemo(() => computePumpHydraulics(pumpInputs), [pumpInputs]);
  const compOutputs = useMemo(() => computeCompressorPower(compInputs), [compInputs]);
  const valveOutputs = useMemo(() => computeControlValveCv(valveInputs), [valveInputs]);
  const psvOutputs = useMemo(() => computePsvSizing(psvInputs), [psvInputs]);
  const hxOutputs = useMemo(() => computeHeatExchanger(hxInputs), [hxInputs]);
  const univOutputs = useMemo(() => computeUniversalEquipment(univInputs), [univInputs]);
  const roiOutputs = useMemo(() => computeRoiAnalysis(roiInputs), [roiInputs]);

  const handleSelectCalculator = (calcId: AssessmentType) => {
    setActiveCalc(calcId);
    setSaveFeedback(null);
    if (!isCustomTitle) {
      setAssessmentTitle(DEFAULT_TITLES[calcId]);
    }
  };

  const handleCarryToRoi = (opts: {
    baselineOpexUsd?: number;
    energySavingsUsd?: number;
    note: string;
  }) => {
    setRoiInputs((prev) => ({
      ...prev,
      baselineAnnualOpexUsd:
        opts.baselineOpexUsd !== undefined ? Math.round(opts.baselineOpexUsd) : prev.baselineAnnualOpexUsd,
      annualEnergySavingsUsd:
        opts.energySavingsUsd !== undefined ? Math.round(opts.energySavingsUsd) : prev.annualEnergySavingsUsd,
    }));
    setActiveCalc('roi_tco');
    if (!isCustomTitle) {
      setAssessmentTitle(`${assessmentTitle} · Financial Model`);
    }
    setSaveFeedback(opts.note);
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      setSaveFeedback('Please sign in with Google in the top bar to save assessments.');
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    const title = assessmentTitle.trim() || DEFAULT_TITLES[activeCalc];
    try {
      if (activeCalc === 'pump_hydraulics') {
        await onSaveAssessment({
          title,
          type: 'pump_hydraulics',
          industry: calcIndustry,
          summaryMetric: `${pumpOutputs.electricalPowerKw.toFixed(1)} kW · $${Math.round(
            pumpOutputs.annualCostSavingsUsd
          ).toLocaleString()}/yr savings`,
          inputs: { ...pumpInputs },
          outputs: {
            hydraulicPowerKw: Number(pumpOutputs.hydraulicPowerKw.toFixed(2)),
            shaftPowerKw: Number(pumpOutputs.shaftPowerKw.toFixed(2)),
            electricalPowerKw: Number(pumpOutputs.electricalPowerKw.toFixed(2)),
            annualEnergyKwh: Math.round(pumpOutputs.annualEnergyKwh),
            annualEnergyCostUsd: Math.round(pumpOutputs.annualEnergyCostUsd),
            annualCostSavingsUsd: Math.round(pumpOutputs.annualCostSavingsUsd),
          },
        });
      } else if (activeCalc === 'compressor_air') {
        await onSaveAssessment({
          title,
          type: 'compressor_air',
          industry: calcIndustry,
          summaryMetric: `${compOutputs.electricalPowerKw.toFixed(1)} kW · Ratio ${compOutputs.overallCompressionRatio.toFixed(2)}:1`,
          inputs: { ...compInputs },
          outputs: {
            overallCompressionRatio: Number(compOutputs.overallCompressionRatio.toFixed(2)),
            stageCompressionRatio: Number(compOutputs.stageCompressionRatio.toFixed(2)),
            isentropicPowerKw: Number(compOutputs.isentropicPowerKw.toFixed(2)),
            shaftPowerKw: Number(compOutputs.shaftPowerKw.toFixed(2)),
            electricalPowerKw: Number(compOutputs.electricalPowerKw.toFixed(2)),
            estStageDischargeTempC: Number(compOutputs.estStageDischargeTempC.toFixed(1)),
            annualEnergyCostUsd: Math.round(compOutputs.annualEnergyCostUsd),
          },
        });
      } else if (activeCalc === 'control_valve') {
        await onSaveAssessment({
          title,
          type: 'control_valve',
          industry: calcIndustry,
          summaryMetric: `Req Cv ${valveOutputs.requiredCv.toFixed(1)} (${valveOutputs.valveOpeningPctOfRatedCv.toFixed(0)}% rated)`,
          inputs: { ...valveInputs },
          outputs: {
            deltaPBar: Number(valveOutputs.deltaPBar.toFixed(2)),
            requiredCv: Number(valveOutputs.requiredCv.toFixed(2)),
            requiredKv: Number(valveOutputs.requiredKv.toFixed(2)),
            valveOpeningPctOfRatedCv: Number(valveOutputs.valveOpeningPctOfRatedCv.toFixed(1)),
            pipeVelocityMs: Number(valveOutputs.pipeVelocityMs.toFixed(2)),
            sizingStatus: valveOutputs.sizingStatus,
          },
        });
      } else if (activeCalc === 'psv_relief') {
        await onSaveAssessment({
          title,
          type: 'psv_relief',
          industry: calcIndustry,
          summaryMetric: `Orifice ${psvOutputs.recommendedOrificeCode} · Req ${psvOutputs.requiredAreaMm2.toFixed(0)} mm²`,
          inputs: { ...psvInputs },
          outputs: {
            relievingPressureBara: Number(psvOutputs.relievingPressureBara.toFixed(2)),
            requiredAreaMm2: Number(psvOutputs.requiredAreaMm2.toFixed(1)),
            recommendedOrificeCode: psvOutputs.recommendedOrificeCode,
            recommendedOrificeAreaMm2: psvOutputs.recommendedOrificeAreaMm2,
            orificeMarginPct: Number(psvOutputs.orificeMarginPct.toFixed(1)),
          },
        });
      } else if (activeCalc === 'heat_exchanger') {
        await onSaveAssessment({
          title,
          type: 'heat_exchanger',
          industry: calcIndustry,
          summaryMetric: `${hxOutputs.heatDutyKw.toFixed(0)} kW · Design Area ${hxOutputs.designAreaM2.toFixed(1)} m²`,
          inputs: { ...hxInputs },
          outputs: {
            heatDutyKw: Number(hxOutputs.heatDutyKw.toFixed(1)),
            requiredColdFlowKgh: Math.round(hxOutputs.requiredColdFlowKgh),
            lmtdC: Number(hxOutputs.lmtdC.toFixed(2)),
            cleanAreaM2: Number(hxOutputs.cleanAreaM2.toFixed(2)),
            designAreaM2: Number(hxOutputs.designAreaM2.toFixed(2)),
          },
        });
      } else if (activeCalc === 'universal_equipment') {
        await onSaveAssessment({
          title,
          type: 'universal_equipment',
          industry: calcIndustry,
          summaryMetric: `${univOutputs.totalElectricalDrawKw.toFixed(1)} kW · $${Math.round(
            univOutputs.totalAnnualOperatingCostUsd
          ).toLocaleString()}/yr OPEX`,
          inputs: { ...univInputs },
          outputs: {
            totalNameplateKw: Number(univOutputs.totalNameplateKw.toFixed(2)),
            activeProcessKw: Number(univOutputs.activeProcessKw.toFixed(2)),
            totalElectricalDrawKw: Number(univOutputs.totalElectricalDrawKw.toFixed(2)),
            annualEnergyKwh: Math.round(univOutputs.annualEnergyKwh),
            annualElectricityCostUsd: Math.round(univOutputs.annualElectricityCostUsd),
            totalAnnualOperatingCostUsd: Math.round(univOutputs.totalAnnualOperatingCostUsd),
          },
        });
      } else {
        await onSaveAssessment({
          title,
          type: 'roi_tco',
          industry: calcIndustry,
          summaryMetric: `Payback ${
            Number.isFinite(roiOutputs.simplePaybackYears)
              ? `${roiOutputs.simplePaybackYears.toFixed(2)} yrs`
              : 'N/A'
          } · NPV $${Math.round(roiOutputs.npvUsd).toLocaleString()}`,
          inputs: { ...roiInputs },
          outputs: {
            totalAnnualBenefitUsd: Math.round(roiOutputs.totalAnnualBenefitUsd),
            simplePaybackYears: Number.isFinite(roiOutputs.simplePaybackYears)
              ? Number(roiOutputs.simplePaybackYears.toFixed(2))
              : -1,
            npvUsd: Math.round(roiOutputs.npvUsd),
            irrPct: roiOutputs.irrPct !== null ? Number(roiOutputs.irrPct.toFixed(1)) : 'N/A',
            totalRoiPct: Number(roiOutputs.totalRoiPct.toFixed(1)),
            netTcoSavingsUsd: Math.round(roiOutputs.netTcoSavingsUsd),
          },
        });
      }
      setSaveFeedback('Assessment saved to your account.');
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : 'Unable to save assessment.');
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyzeWithAdvisor = () => {
    const title = assessmentTitle.trim() || DEFAULT_TITLES[activeCalc];
    if (activeCalc === 'pump_hydraulics') {
      const summary = [
        `Assessment Type: Centrifugal Pump Hydraulic & Energy Calculation`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Operating Inputs:`,
        `- Flow Rate (Q): ${pumpInputs.flowRateM3h} m3/h | Head (H): ${pumpInputs.totalHeadM} m | SG: ${pumpInputs.specificGravity}`,
        `- Current Pump Eff: ${pumpInputs.pumpEfficiencyPct}% | Motor Eff: ${pumpInputs.motorEfficiencyPct}% | Target Pump Eff: ${pumpInputs.upgradedEfficiencyPct}%`,
        `- Operating Hours: ${pumpInputs.operatingHoursPerYear} hr/yr | Tariff: $${pumpInputs.electricityTariffUsd}/kWh`,
        `Calculated Results:`,
        `- Hydraulic Power: ${pumpOutputs.hydraulicPowerKw.toFixed(2)} kW | Shaft Power: ${pumpOutputs.shaftPowerKw.toFixed(2)} kW | Electrical Input: ${pumpOutputs.electricalPowerKw.toFixed(2)} kW`,
        `- Specific Energy: ${pumpOutputs.specificEnergyKwhPerM3.toFixed(3)} kWh/m3 | Annual Cost: $${Math.round(pumpOutputs.annualEnergyCostUsd).toLocaleString()}/yr`,
        `- Estimated Annual Savings at Target Efficiency: $${Math.round(pumpOutputs.annualCostSavingsUsd).toLocaleString()}/yr (${Math.round(pumpOutputs.annualEnergySavingsKwh).toLocaleString()} kWh/yr)`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else if (activeCalc === 'compressor_air') {
      const summary = [
        `Assessment Type: Industrial Compressor & Gas Power Calculation`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Operating Inputs:`,
        `- Standard Capacity: ${compInputs.flowRateNm3h} Nm3/h | P1: ${compInputs.suctionPressureBara} bara | P2: ${compInputs.dischargePressureBara} bara`,
        `- Suction Temp: ${compInputs.suctionTempC} C | Gas k (Cp/Cv): ${compInputs.gasGammaK} | Stages: ${compInputs.stages}`,
        `- Isentropic Eff: ${compInputs.isentropicEffPct}% | Mech/Motor Eff: ${compInputs.mechMotorEffPct}% | Hours: ${compInputs.operatingHoursPerYear} hr/yr`,
        `Calculated Results:`,
        `- Overall Compression Ratio: ${compOutputs.overallCompressionRatio.toFixed(2)} (Stage ratio ${compOutputs.stageCompressionRatio.toFixed(2)})`,
        `- Isentropic Power: ${compOutputs.isentropicPowerKw.toFixed(2)} kW | Shaft Power: ${compOutputs.shaftPowerKw.toFixed(2)} kW | Electrical Draw: ${compOutputs.electricalPowerKw.toFixed(2)} kW`,
        `- Est. Stage Discharge Temp (pre-intercooler): ${compOutputs.estStageDischargeTempC.toFixed(1)} C | Specific Power: ${compOutputs.specificPowerKwPerNm3Min.toFixed(2)} kW/(Nm3/min)`,
        `- Annual Energy Cost: $${Math.round(compOutputs.annualEnergyCostUsd).toLocaleString()}/yr (${Math.round(compOutputs.annualEnergyKwh).toLocaleString()} kWh/yr)`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else if (activeCalc === 'control_valve') {
      const summary = [
        `Assessment Type: Control Valve (Cv/Kv) Preliminary Sizing (ISA-75.01 / IEC 60534)`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Service Inputs:`,
        `- Service Fluid: ${valveInputs.serviceFluid} | Flow: ${valveInputs.flowRate} ${valveInputs.serviceFluid === 'liquid' ? 'm3/h' : 'Nm3/h'}`,
        `- P1: ${valveInputs.inletPressureBarg} barg | P2: ${valveInputs.outletPressureBarg} barg | Temp: ${valveInputs.operatingTempC} C`,
        `- ${valveInputs.serviceFluid === 'liquid' ? 'SG' : 'MW (g/mol)'}: ${valveInputs.fluidSgOrMw} | Candidate Valve Rated Cv: ${valveInputs.ratedValveCv} | Pipe ID: ${valveInputs.pipeIdMm} mm`,
        `Calculated Results:`,
        `- Delta P: ${valveOutputs.deltaPBar.toFixed(2)} bar (Ratio x = ${valveOutputs.pressureDropRatioX.toFixed(3)})`,
        `- Required Cv: ${valveOutputs.requiredCv.toFixed(2)} (Kv: ${valveOutputs.requiredKv.toFixed(2)})`,
        `- % of Candidate Rated Cv: ${valveOutputs.valveOpeningPctOfRatedCv.toFixed(1)}% | Line Velocity: ${valveOutputs.pipeVelocityMs.toFixed(2)} m/s`,
        `- Screening Status: ${valveOutputs.sizingStatus}`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else if (activeCalc === 'psv_relief') {
      const summary = [
        `Assessment Type: Pressure Safety Valve (PSV) API 520 Preliminary Screening`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Relief Scenario Inputs:`,
        `- Phase: ${psvInputs.fluidPhase} | Relieving Flow: ${psvInputs.relievingFlow} ${psvInputs.fluidPhase === 'gas' ? 'kg/h' : 'm3/h'}`,
        `- Set Pressure: ${psvInputs.setPressureBarg} barg | Overpressure: ${psvInputs.overpressurePct}% | Backpressure: ${psvInputs.backpressureBarg} barg`,
        `- Temp: ${psvInputs.relievingTempC} C | ${psvInputs.fluidPhase === 'gas' ? `MW ${psvInputs.mwOrSg} g/mol, k=${psvInputs.gasKappaK}, Z=${psvInputs.compressibilityZ}` : `SG ${psvInputs.mwOrSg}`}`,
        `Calculated Results:`,
        `- Relieving Pressure P1: ${psvOutputs.relievingPressureBara.toFixed(2)} bara | Backpressure % of Set: ${psvOutputs.backpressurePctOfSet.toFixed(1)}%`,
        `- Required Effective Area: ${psvOutputs.requiredAreaMm2.toFixed(1)} mm2`,
        `- Nearest Standard API 526 Orifice: ${psvOutputs.recommendedOrificeCode} (${psvOutputs.recommendedOrificeAreaMm2} mm2, +${psvOutputs.orificeMarginPct.toFixed(1)}% margin)`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else if (activeCalc === 'heat_exchanger') {
      const summary = [
        `Assessment Type: Heat Exchanger Thermal Duty & LMTD Area Sizing`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Process Stream Inputs:`,
        `- Configuration: ${hxInputs.flowType}-current | Hot Flow: ${hxInputs.hotFlowKgh} kg/h (Cp ${hxInputs.hotCpKjKgK} kJ/kg.K)`,
        `- Hot Side: ${hxInputs.hotInC} C -> ${hxInputs.hotOutC} C | Cold Side: ${hxInputs.coldInC} C -> ${hxInputs.coldOutC} C`,
        `- Assumed Overall U: ${hxInputs.overallUWm2K} W/m2.K | Fouling/Safety Margin: ${hxInputs.designMarginPct}%`,
        `Calculated Results:`,
        `- Thermal Duty (Q): ${hxOutputs.heatDutyKw.toFixed(1)} kW | Required Cold Mass Flow: ${Math.round(hxOutputs.requiredColdFlowKgh).toLocaleString()} kg/h`,
        `- LMTD: ${hxOutputs.lmtdC.toFixed(2)} C (dT1=${hxOutputs.dt1C.toFixed(1)} C, dT2=${hxOutputs.dt2C.toFixed(1)} C)`,
        `- Clean Area: ${hxOutputs.cleanAreaM2.toFixed(2)} m2 | Design Area (incl. margin): ${hxOutputs.designAreaM2.toFixed(2)} m2`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else if (activeCalc === 'universal_equipment') {
      const summary = [
        `Assessment Type: Universal Industrial Equipment / Integrated Skid Load & OPEX`,
        `Title: ${title}`,
        `Equipment / Skid Tag: ${univInputs.equipmentLabel}`,
        `Industry: ${calcIndustry}`,
        `Inputs:`,
        `- Active Units: ${univInputs.unitCount} x ${univInputs.ratedPowerPerUnitKw} kW | Load Factor: ${univInputs.loadFactorPct}% | Drive/Motor Eff: ${univInputs.driveEfficiencyPct}%`,
        `- Aux Instrumentation/PLC/Panel Load: ${univInputs.auxControlLoadKw} kW | Hours: ${univInputs.operatingHoursPerYear} hr/yr | Tariff: $${univInputs.electricityTariffUsd}/kWh | Maint: $${univInputs.annualMaintenanceUsd}/yr`,
        `Calculated Results:`,
        `- Total Nameplate: ${univOutputs.totalNameplateKw.toFixed(1)} kW | Total Electrical Draw: ${univOutputs.totalElectricalDrawKw.toFixed(2)} kW`,
        `- Annual Energy: ${Math.round(univOutputs.annualEnergyKwh).toLocaleString()} kWh/yr ($${Math.round(univOutputs.annualElectricityCostUsd).toLocaleString()}/yr electricity)`,
        `- Total Annual Operating Cost (Energy + Maintenance): $${Math.round(univOutputs.totalAnnualOperatingCostUsd).toLocaleString()}/yr`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    } else {
      const annualRoiPct =
        roiInputs.initialCapexUsd > 0
          ? (roiOutputs.totalAnnualBenefitUsd / roiInputs.initialCapexUsd) * 100
          : 0;
      const directCashSavingsUsd =
        roiInputs.annualEnergySavingsUsd + roiInputs.annualMaintenanceSavingsUsd;
      const summary = [
        `Assessment Type: Industrial CAPEX / OPEX / ROI / NPV / TCO Financial Model`,
        `Title: ${title}`,
        `Industry: ${calcIndustry}`,
        `Scenario Inputs:`,
        `- Initial CAPEX: $${roiInputs.initialCapexUsd.toLocaleString()} | Baseline Annual OPEX: $${roiInputs.baselineAnnualOpexUsd.toLocaleString()}/yr`,
        `- Direct Cash Savings: $${directCashSavingsUsd.toLocaleString()}/yr | Avoided Downtime: $${roiInputs.annualDowntimeReductionUsd.toLocaleString()}/yr`,
        `- Horizon: ${roiInputs.projectYears} yrs | WACC: ${roiInputs.discountRatePct}% | Salvage: $${roiInputs.salvageValueUsd.toLocaleString()}`,
        `Calculated Results:`,
        `- Total Annual Net Benefit: $${Math.round(roiOutputs.totalAnnualBenefitUsd).toLocaleString()}/yr`,
        `- Simple Payback: ${Number.isFinite(roiOutputs.simplePaybackYears) ? roiOutputs.simplePaybackYears.toFixed(2) + ' years' : 'N/A'} | Annual ROI: ${annualRoiPct.toFixed(1)}%/yr`,
        `- NPV: $${Math.round(roiOutputs.npvUsd).toLocaleString()} | IRR: ${roiOutputs.irrPct !== null ? roiOutputs.irrPct.toFixed(1) + '%' : 'N/A'}`,
        `- ${roiInputs.projectYears}-Year Net TCO Savings: $${Math.round(roiOutputs.netTcoSavingsUsd).toLocaleString()}`,
      ].join('\n');
      onSendToAdvisor(title, summary, calcIndustry);
    }
  };

  // SVG chart scaling for ROI cash flow
  const chartPoints = roiOutputs.yearlyCumulativeCashFlow;
  const minVal = Math.min(...chartPoints.map((p) => p.cumulativeUsd), 0);
  const maxVal = Math.max(...chartPoints.map((p) => p.cumulativeUsd), 1000);
  const valSpan = Math.max(1, maxVal - minVal);
  const svgW = 540;
  const svgH = 210;
  const padL = 62;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = svgW - padL - padR;
  const innerH = svgH - padT - padB;
  const zeroY = padT + ((maxVal - 0) / valSpan) * innerH;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Engineering &amp; Financial Assessment Workbench
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Multi-equipment engineering calculators (rotating machinery, valves, PSV, thermal,
              universal skid load) and CAPEX/OPEX/TCO financial modeling.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Active Module: {ASSESSMENT_TYPE_LABELS[activeCalc]}
          </div>
        </div>

        {/* Multi-Equipment Selector Strip */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
          role="tablist"
          aria-label="Engineering and financial calculators"
        >
          {CALCULATOR_TABS.map((tab) => {
            const active = activeCalc === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCalculator(tab.id)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8] dark:border-[#1686C8]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#1686C8]'
                }`}
              >
                <div
                  className={`text-[10px] font-medium uppercase tracking-wider ${
                    active ? 'text-[#38BDF8] dark:text-sky-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {tab.category}
                </div>
                <div className="mt-0.5 text-xs font-semibold truncate">{tab.shortLabel}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Assessment Title & Industry Context Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="md:col-span-5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Assessment Title
          </label>
          <input
            type="text"
            value={assessmentTitle}
            onChange={(e) => {
              setAssessmentTitle(e.target.value);
              setIsCustomTitle(true);
            }}
            maxLength={180}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Industry Context
          </label>
          <select
            value={calcIndustry}
            onChange={(e) => setCalcIndustry(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            {INDUSTRY_VERTICALS.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4 flex items-end gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Case'}
          </button>
          <button
            type="button"
            onClick={handleAnalyzeWithAdvisor}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-medium rounded-lg bg-[#1686C8] text-white hover:bg-[#116ea6] transition-colors whitespace-nowrap"
          >
            Analyze with Mr. Palapa
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {saveFeedback && (
        <div className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
          {saveFeedback}
        </div>
      )}

      {/* 1. PUMP HYDRAULICS */}
      {activeCalc === 'pump_hydraulics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
              Centrifugal Pump Operating Parameters
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label="Flow Rate Q (m³/h)"
                value={pumpInputs.flowRateM3h}
                min={0}
                step={1}
                onChange={(v) => setPumpInputs((p) => ({ ...p, flowRateM3h: v }))}
              />
              <NumericField
                label="Total Head H (m)"
                value={pumpInputs.totalHeadM}
                min={0}
                step={0.5}
                onChange={(v) => setPumpInputs((p) => ({ ...p, totalHeadM: v }))}
              />
              <NumericField
                label="Specific Gravity (SG)"
                value={pumpInputs.specificGravity}
                min={0.5}
                step={0.01}
                onChange={(v) => setPumpInputs((p) => ({ ...p, specificGravity: v }))}
              />
              <NumericField
                label="Operating Hours / yr"
                value={pumpInputs.operatingHoursPerYear}
                min={0}
                max={8760}
                step={100}
                onChange={(v) => setPumpInputs((p) => ({ ...p, operatingHoursPerYear: v }))}
              />
              <NumericField
                label="Current Pump Eff. ηp (%)"
                value={pumpInputs.pumpEfficiencyPct}
                min={10}
                max={95}
                step={1}
                onChange={(v) => setPumpInputs((p) => ({ ...p, pumpEfficiencyPct: v }))}
              />
              <NumericField
                label="Motor Eff. ηm (%)"
                value={pumpInputs.motorEfficiencyPct}
                min={50}
                max={98}
                step={0.5}
                onChange={(v) => setPumpInputs((p) => ({ ...p, motorEfficiencyPct: v }))}
              />
              <NumericField
                label="Target Eff. Upgrade (%)"
                value={pumpInputs.upgradedEfficiencyPct}
                min={10}
                max={95}
                step={1}
                onChange={(v) => setPumpInputs((p) => ({ ...p, upgradedEfficiencyPct: v }))}
              />
              <NumericField
                label="Electricity Tariff ($/kWh)"
                value={pumpInputs.electricityTariffUsd}
                min={0}
                step={0.01}
                onChange={(v) => setPumpInputs((p) => ({ ...p, electricityTariffUsd: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 text-xs text-slate-500 dark:text-slate-400">
              <p>
                Assumes steady-state operation at fixed duty point (ρ = 1000 × SG kg/m³). Verify
                NPSHa margin, viscosity correction (HI standard), and system curve before retrofit.
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCarryToRoi({
                    baselineOpexUsd: pumpOutputs.annualEnergyCostUsd,
                    energySavingsUsd: pumpOutputs.annualCostSavingsUsd,
                    note: 'Applied pump baseline energy cost & retrofit savings to the CAPEX / ROI model.',
                  })
                }
                className="self-start text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                Apply savings to CAPEX / ROI Model →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Hydraulic Power (Ph)"
                value={`${pumpOutputs.hydraulicPowerKw.toFixed(2)} kW`}
              />
              <MetricTile
                label="Shaft Power (Ps)"
                value={`${pumpOutputs.shaftPowerKw.toFixed(2)} kW`}
              />
              <MetricTile
                label="Electrical Input (Pe)"
                value={`${pumpOutputs.electricalPowerKw.toFixed(2)} kW`}
              />
              <MetricTile
                label="Specific Energy"
                value={`${pumpOutputs.specificEnergyKwhPerM3.toFixed(3)} kWh/m³`}
              />
            </div>

            <FormulaTable
              title="Transparent Hydraulic Calculation Breakdown"
              rows={[
                {
                  parameter: 'Hydraulic Power (Ph)',
                  formula: '(ρ · g · Q · H) / 3,600,000',
                  value: `${pumpOutputs.hydraulicPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Shaft Power (Ps)',
                  formula: 'Ph / ηp',
                  value: `${pumpOutputs.shaftPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Electrical Input (Pe)',
                  formula: 'Ps / ηm',
                  value: `${pumpOutputs.electricalPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Baseline Annual Energy',
                  formula: 'Pe · Hours',
                  value: `${Math.round(pumpOutputs.annualEnergyKwh).toLocaleString()} kWh/yr`,
                },
                {
                  parameter: 'Baseline Annual Cost',
                  formula: 'Energy · Tariff',
                  value: `$${Math.round(pumpOutputs.annualEnergyCostUsd).toLocaleString()}/yr`,
                },
                {
                  parameter: 'Upgraded Power (η_target)',
                  formula: 'Ph / (η_target · ηm)',
                  value: `${pumpOutputs.upgradedElectricalPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Potential Annual Savings',
                  formula: '(Pe - Pe_up) · Hrs · Tariff',
                  value: `$${Math.round(pumpOutputs.annualCostSavingsUsd).toLocaleString()}/yr`,
                  highlight: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 2. COMPRESSOR & BLOWER POWER */}
      {activeCalc === 'compressor_air' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
              Compressor / Blower Gas Parameters
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label="Capacity (Nm³/h)"
                value={compInputs.flowRateNm3h}
                min={0}
                step={25}
                onChange={(v) => setCompInputs((p) => ({ ...p, flowRateNm3h: v }))}
              />
              <NumericField
                label="Stages (1–4)"
                value={compInputs.stages}
                min={1}
                max={4}
                step={1}
                onChange={(v) => setCompInputs((p) => ({ ...p, stages: v }))}
              />
              <NumericField
                label="Suction P1 (bar abs)"
                value={compInputs.suctionPressureBara}
                min={0.2}
                step={0.05}
                onChange={(v) => setCompInputs((p) => ({ ...p, suctionPressureBara: v }))}
              />
              <NumericField
                label="Discharge P2 (bar abs)"
                value={compInputs.dischargePressureBara}
                min={0.5}
                step={0.1}
                onChange={(v) => setCompInputs((p) => ({ ...p, dischargePressureBara: v }))}
              />
              <NumericField
                label="Suction Temp T1 (°C)"
                value={compInputs.suctionTempC}
                min={-40}
                max={120}
                step={1}
                onChange={(v) => setCompInputs((p) => ({ ...p, suctionTempC: v }))}
              />
              <NumericField
                label="Gas k (Cp/Cv, Air=1.4)"
                value={compInputs.gasGammaK}
                min={1.05}
                max={1.67}
                step={0.01}
                onChange={(v) => setCompInputs((p) => ({ ...p, gasGammaK: v }))}
              />
              <NumericField
                label="Isentropic Eff. η_is (%)"
                value={compInputs.isentropicEffPct}
                min={25}
                max={95}
                step={1}
                onChange={(v) => setCompInputs((p) => ({ ...p, isentropicEffPct: v }))}
              />
              <NumericField
                label="Mech & Motor Eff. (%)"
                value={compInputs.mechMotorEffPct}
                min={40}
                max={98}
                step={0.5}
                onChange={(v) => setCompInputs((p) => ({ ...p, mechMotorEffPct: v }))}
              />
              <NumericField
                label="Operating Hours / yr"
                value={compInputs.operatingHoursPerYear}
                min={0}
                max={8760}
                step={100}
                onChange={(v) => setCompInputs((p) => ({ ...p, operatingHoursPerYear: v }))}
              />
              <NumericField
                label="Electricity Tariff ($/kWh)"
                value={compInputs.electricityTariffUsd}
                min={0}
                step={0.01}
                onChange={(v) => setCompInputs((p) => ({ ...p, electricityTariffUsd: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 text-xs text-slate-500 dark:text-slate-400">
              <p>
                Assumes equal stage compression ratio with ideal intercooling back to T1 between
                stages. Confirm Z factor, intercooler ΔP, and dryer purge load for air/process gas
                skids.
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCarryToRoi({
                    baselineOpexUsd: compOutputs.annualEnergyCostUsd,
                    note: 'Applied compressor annual electricity cost as Baseline OPEX in the CAPEX / ROI model.',
                  })
                }
                className="self-start text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                Use baseline OPEX in CAPEX / ROI Model →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Electrical Power"
                value={`${compOutputs.electricalPowerKw.toFixed(1)} kW`}
              />
              <MetricTile
                label="Compression Ratio"
                value={`${compOutputs.overallCompressionRatio.toFixed(2)} : 1`}
              />
              <MetricTile
                label="Specific Power"
                value={`${compOutputs.specificPowerKwPerNm3Min.toFixed(2)} kW/Nm³/m`}
              />
              <MetricTile
                label="Stage Exit Temp"
                value={`${compOutputs.estStageDischargeTempC.toFixed(0)} °C`}
              />
            </div>

            <FormulaTable
              title="Multi-Stage Compression Calculation Breakdown"
              rows={[
                {
                  parameter: 'Actual Suction Volume (Q1)',
                  formula: 'Q_Nm3h · (1.01325 / P1) · (T1_K / 273.15)',
                  value: `${compOutputs.actualSuctionFlowM3h.toFixed(1)} m³/h`,
                },
                {
                  parameter: 'Stage Compression Ratio (r_s)',
                  formula: '(P2 / P1)^(1 / Stages)',
                  value: `${compOutputs.stageCompressionRatio.toFixed(3)}`,
                },
                {
                  parameter: 'Isentropic Gas Power (P_is)',
                  formula: 'N · (k/(k-1)) · P1 · Q1 · [r_s^((k-1)/k) - 1]',
                  value: `${compOutputs.isentropicPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Shaft Power (Ps)',
                  formula: 'P_is / η_is',
                  value: `${compOutputs.shaftPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Electrical Drive Power (Pe)',
                  formula: 'Ps / η_mech_motor',
                  value: `${compOutputs.electricalPowerKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Annual Energy Consumption',
                  formula: 'Pe · Hours',
                  value: `${Math.round(compOutputs.annualEnergyKwh).toLocaleString()} kWh/yr`,
                },
                {
                  parameter: 'Annual Electricity Cost',
                  formula: 'Energy · Tariff',
                  value: `$${Math.round(compOutputs.annualEnergyCostUsd).toLocaleString()}/yr`,
                  highlight: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 3. CONTROL VALVE (Cv) SIZING */}
      {activeCalc === 'control_valve' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
                Control Valve Service Parameters
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() =>
                    setValveInputs((p) => ({
                      ...p,
                      serviceFluid: 'liquid',
                      fluidSgOrMw: 1.0,
                      flowRate: 120,
                    }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    valveInputs.serviceFluid === 'liquid'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Liquid
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setValveInputs((p) => ({
                      ...p,
                      serviceFluid: 'gas',
                      fluidSgOrMw: 28.97,
                      flowRate: 1800,
                    }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    valveInputs.serviceFluid === 'gas'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Gas / Air
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label={
                  valveInputs.serviceFluid === 'liquid' ? 'Flow Rate Q (m³/h)' : 'Flow Rate Q (Nm³/h)'
                }
                value={valveInputs.flowRate}
                min={0}
                step={5}
                onChange={(v) => setValveInputs((p) => ({ ...p, flowRate: v }))}
              />
              <NumericField
                label={
                  valveInputs.serviceFluid === 'liquid' ? 'Specific Gravity (SG)' : 'Molecular Wt (g/mol)'
                }
                value={valveInputs.fluidSgOrMw}
                min={0.1}
                step={0.1}
                onChange={(v) => setValveInputs((p) => ({ ...p, fluidSgOrMw: v }))}
              />
              <NumericField
                label="Upstream P1 (bar g)"
                value={valveInputs.inletPressureBarg}
                min={0}
                step={0.2}
                onChange={(v) => setValveInputs((p) => ({ ...p, inletPressureBarg: v }))}
              />
              <NumericField
                label="Downstream P2 (bar g)"
                value={valveInputs.outletPressureBarg}
                min={0}
                step={0.2}
                onChange={(v) => setValveInputs((p) => ({ ...p, outletPressureBarg: v }))}
              />
              <NumericField
                label="Operating Temp (°C)"
                value={valveInputs.operatingTempC}
                min={-50}
                max={450}
                step={5}
                onChange={(v) => setValveInputs((p) => ({ ...p, operatingTempC: v }))}
              />
              <NumericField
                label="Candidate Valve Rated Cv"
                value={valveInputs.ratedValveCv}
                min={0.1}
                step={5}
                onChange={(v) => setValveInputs((p) => ({ ...p, ratedValveCv: v }))}
              />
              <NumericField
                label="Line Pipe ID (mm)"
                value={valveInputs.pipeIdMm}
                min={10}
                step={1}
                onChange={(v) => setValveInputs((p) => ({ ...p, pipeIdMm: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Preliminary ISA-75.01 / IEC 60534 screening (assuming Fp=1, non-flashing liquid or
              subsonic gas with Fk·xT ≈ 0.7). Verify vapor pressure (Pv), cavitation index (FL),
              noise dBA, and trim characteristic before valve procurement.
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Required Cv"
                value={valveOutputs.requiredCv.toFixed(1)}
              />
              <MetricTile
                label="Required Kv"
                value={valveOutputs.requiredKv.toFixed(1)}
              />
              <MetricTile
                label="% of Rated Cv"
                value={`${valveOutputs.valveOpeningPctOfRatedCv.toFixed(1)}%`}
                positive={
                  valveOutputs.valveOpeningPctOfRatedCv >= 20 &&
                  valveOutputs.valveOpeningPctOfRatedCv <= 85
                }
              />
              <MetricTile
                label="Pipe Velocity"
                value={`${valveOutputs.pipeVelocityMs.toFixed(2)} m/s`}
              />
            </div>

            <FormulaTable
              title="Control Valve Sizing Breakdown"
              rows={[
                {
                  parameter: 'Differential Pressure (ΔP)',
                  formula: 'P1 - P2',
                  value: `${valveOutputs.deltaPBar.toFixed(2)} bar`,
                },
                {
                  parameter: 'Pressure Drop Ratio (x)',
                  formula: 'ΔP / P1_abs',
                  value: `${valveOutputs.pressureDropRatioX.toFixed(3)}`,
                },
                {
                  parameter: 'Gas Expansion Factor (Y)',
                  formula:
                    valveInputs.serviceFluid === 'liquid'
                      ? '1.000 (Incompressible)'
                      : '1 - x / (3 · Fk · xT)',
                  value: `${valveOutputs.expansionFactorY.toFixed(3)}`,
                },
                {
                  parameter: 'Required Flow Coeff. (Cv)',
                  formula:
                    valveInputs.serviceFluid === 'liquid'
                      ? '1.156 · Q · √(SG / ΔP)'
                      : 'Q_Nm3h / (393.9 · P1_abs · Y · √(x / (Gf · T_K)))',
                  value: `${valveOutputs.requiredCv.toFixed(2)}`,
                },
                {
                  parameter: 'Metric Flow Coeff. (Kv)',
                  formula: '0.865 · Cv',
                  value: `${valveOutputs.requiredKv.toFixed(2)}`,
                },
                {
                  parameter: 'Operating Ratio (Cv / Rated)',
                  formula: '(Cv_req / Cv_rated) · 100%',
                  value: `${valveOutputs.valveOpeningPctOfRatedCv.toFixed(1)}%`,
                },
                {
                  parameter: 'Screening Assessment',
                  formula: 'Control Authority Check',
                  value: valveOutputs.sizingStatus,
                  highlight: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 4. PSV RELIEF (API 520) */}
      {activeCalc === 'psv_relief' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
                PSV Relief Parameters (API 520)
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() =>
                    setPsvInputs((p) => ({
                      ...p,
                      fluidPhase: 'gas',
                      relievingFlow: 5000,
                      mwOrSg: 28.97,
                    }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    psvInputs.fluidPhase === 'gas'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Gas / Vapor
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPsvInputs((p) => ({
                      ...p,
                      fluidPhase: 'liquid',
                      relievingFlow: 45,
                      mwOrSg: 0.95,
                    }))
                  }
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    psvInputs.fluidPhase === 'liquid'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Liquid
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label={
                  psvInputs.fluidPhase === 'gas' ? 'Relieving Mass Flow (kg/h)' : 'Relieving Flow (m³/h)'
                }
                value={psvInputs.relievingFlow}
                min={0}
                step={psvInputs.fluidPhase === 'gas' ? 100 : 1}
                onChange={(v) => setPsvInputs((p) => ({ ...p, relievingFlow: v }))}
              />
              <NumericField
                label="Set Pressure (bar g)"
                value={psvInputs.setPressureBarg}
                min={0.5}
                step={0.5}
                onChange={(v) => setPsvInputs((p) => ({ ...p, setPressureBarg: v }))}
              />
              <NumericField
                label="Allowable Overpressure (%)"
                value={psvInputs.overpressurePct}
                min={0}
                max={25}
                step={1}
                onChange={(v) => setPsvInputs((p) => ({ ...p, overpressurePct: v }))}
              />
              <NumericField
                label="Backpressure (bar g)"
                value={psvInputs.backpressureBarg}
                min={0}
                step={0.1}
                onChange={(v) => setPsvInputs((p) => ({ ...p, backpressureBarg: v }))}
              />
              <NumericField
                label="Relieving Temp (°C)"
                value={psvInputs.relievingTempC}
                min={-60}
                max={500}
                step={5}
                onChange={(v) => setPsvInputs((p) => ({ ...p, relievingTempC: v }))}
              />
              <NumericField
                label={psvInputs.fluidPhase === 'gas' ? 'Gas MW (g/mol)' : 'Liquid SG'}
                value={psvInputs.mwOrSg}
                min={0.1}
                step={0.1}
                onChange={(v) => setPsvInputs((p) => ({ ...p, mwOrSg: v }))}
              />
              {psvInputs.fluidPhase === 'gas' && (
                <>
                  <NumericField
                    label="Gas k (Cp/Cv)"
                    value={psvInputs.gasKappaK}
                    min={1.05}
                    max={1.67}
                    step={0.01}
                    onChange={(v) => setPsvInputs((p) => ({ ...p, gasKappaK: v }))}
                  />
                  <NumericField
                    label="Compressibility Z"
                    value={psvInputs.compressibilityZ}
                    min={0.3}
                    max={1.2}
                    step={0.01}
                    onChange={(v) => setPsvInputs((p) => ({ ...p, compressibilityZ: v }))}
                  />
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Preliminary API 520 / API 526 screening only (assumes critical gas Kd=0.975 or
              non-viscous liquid Kd=0.65, Kb/Kw=1.0). Final PSV sizing must verify built-up
              backpressure, balanced bellows correction, two-phase relief, and ASME/PED compliance.
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Required Area"
                value={`${psvOutputs.requiredAreaMm2.toFixed(1)} mm²`}
              />
              <MetricTile
                label="API 526 Orifice"
                value={`Orifice ${psvOutputs.recommendedOrificeCode}`}
              />
              <MetricTile
                label="Orifice Std Area"
                value={`${psvOutputs.recommendedOrificeAreaMm2} mm²`}
              />
              <MetricTile
                label="Backpressure % Set"
                value={`${psvOutputs.backpressurePctOfSet.toFixed(1)}%`}
                positive={psvOutputs.backpressurePctOfSet <= 10}
              />
            </div>

            <FormulaTable
              title="API 520 Preliminary PSV Orifice Screening"
              rows={[
                {
                  parameter: 'Relieving Pressure (P1)',
                  formula: 'P_set · (1 + Overpressure%) + 1.01325',
                  value: `${psvOutputs.relievingPressureBara.toFixed(2)} bar abs`,
                },
                {
                  parameter: 'Relieving ΔP',
                  formula: 'P1_abs - P_back_abs',
                  value: `${psvOutputs.deltaPBar.toFixed(2)} bar`,
                },
                {
                  parameter: 'Backpressure Ratio',
                  formula: '(P_back_g / P_set_g) · 100%',
                  value: `${psvOutputs.backpressurePctOfSet.toFixed(1)}% ${
                    psvOutputs.backpressurePctOfSet > 10 ? '(Check Balanced Bellows)' : '(Conventional OK)'
                  }`,
                },
                {
                  parameter: 'Required Effective Area (A)',
                  formula:
                    psvInputs.fluidPhase === 'gas'
                      ? 'W / (C · Kd · P1_kPa) · √(T_K · Z / MW)'
                      : '(11.78 · Q_Lmin / Kd) · √(SG / ΔP_kPa)',
                  value: `${psvOutputs.requiredAreaMm2.toFixed(1)} mm²`,
                },
                {
                  parameter: 'Selected API 526 Orifice',
                  formula: 'Smallest Standard API 526 ≥ A',
                  value: `Orifice ${psvOutputs.recommendedOrificeCode} (${psvOutputs.recommendedOrificeAreaMm2} mm²)`,
                  highlight: true,
                },
                {
                  parameter: 'Orifice Capacity Margin',
                  formula: '((A_std - A_req) / A_req) · 100%',
                  value: `+${psvOutputs.orificeMarginPct.toFixed(1)}%`,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 5. HEAT EXCHANGER (LMTD) */}
      {activeCalc === 'heat_exchanger' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
                Heat Exchanger Stream Parameters
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setHxInputs((p) => ({ ...p, flowType: 'counter' }))}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    hxInputs.flowType === 'counter'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Counter
                </button>
                <button
                  type="button"
                  onClick={() => setHxInputs((p) => ({ ...p, flowType: 'parallel' }))}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                    hxInputs.flowType === 'parallel'
                      ? 'bg-[#101E3A] text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Parallel
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label="Hot Mass Flow (kg/h)"
                value={hxInputs.hotFlowKgh}
                min={0}
                step={500}
                onChange={(v) => setHxInputs((p) => ({ ...p, hotFlowKgh: v }))}
              />
              <NumericField
                label="Hot Cp (kJ/kg·K)"
                value={hxInputs.hotCpKjKgK}
                min={0.2}
                step={0.05}
                onChange={(v) => setHxInputs((p) => ({ ...p, hotCpKjKgK: v }))}
              />
              <NumericField
                label="Hot Inlet Th,in (°C)"
                value={hxInputs.hotInC}
                min={-50}
                max={600}
                step={1}
                onChange={(v) => setHxInputs((p) => ({ ...p, hotInC: v }))}
              />
              <NumericField
                label="Hot Outlet Th,out (°C)"
                value={hxInputs.hotOutC}
                min={-50}
                max={600}
                step={1}
                onChange={(v) => setHxInputs((p) => ({ ...p, hotOutC: v }))}
              />
              <NumericField
                label="Cold Inlet Tc,in (°C)"
                value={hxInputs.coldInC}
                min={-50}
                max={400}
                step={1}
                onChange={(v) => setHxInputs((p) => ({ ...p, coldInC: v }))}
              />
              <NumericField
                label="Cold Outlet Tc,out (°C)"
                value={hxInputs.coldOutC}
                min={-50}
                max={400}
                step={1}
                onChange={(v) => setHxInputs((p) => ({ ...p, coldOutC: v }))}
              />
              <NumericField
                label="Cold Cp (kJ/kg·K)"
                value={hxInputs.coldCpKjKgK}
                min={0.2}
                step={0.05}
                onChange={(v) => setHxInputs((p) => ({ ...p, coldCpKjKgK: v }))}
              />
              <NumericField
                label="Overall U (W/m²·K)"
                value={hxInputs.overallUWm2K}
                min={10}
                step={25}
                onChange={(v) => setHxInputs((p) => ({ ...p, overallUWm2K: v }))}
              />
              <NumericField
                label="Fouling Margin (%)"
                value={hxInputs.designMarginPct}
                min={0}
                max={60}
                step={1}
                onChange={(v) => setHxInputs((p) => ({ ...p, designMarginPct: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Assumes single-phase sensible heat exchange (F_T = 1.0). For multi-pass shell-and-tube
              or phase change, verify TEMA LMTD correction factor (F_T) and pressure drop limits.
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {!hxOutputs.tempCrossValid && (
              <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
                Temperature approach invalid or temperature cross detected (check Th,in &gt; Th,out
                and positive ΔT1 / ΔT2 endpoints).
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Thermal Duty (Q)"
                value={`${hxOutputs.heatDutyKw.toFixed(1)} kW`}
              />
              <MetricTile
                label="LMTD"
                value={hxOutputs.tempCrossValid ? `${hxOutputs.lmtdC.toFixed(2)} °C` : 'Invalid'}
              />
              <MetricTile
                label="Clean Surface Area"
                value={`${hxOutputs.cleanAreaM2.toFixed(2)} m²`}
              />
              <MetricTile
                label="Design Area"
                value={`${hxOutputs.designAreaM2.toFixed(2)} m²`}
              />
            </div>

            <FormulaTable
              title="Heat Exchanger LMTD Calculation Breakdown"
              rows={[
                {
                  parameter: 'Heat Duty (Q)',
                  formula: 'm_hot · Cp_hot · (Th,in - Th,out) / 3600',
                  value: `${hxOutputs.heatDutyKw.toFixed(1)} kW`,
                },
                {
                  parameter: 'Required Cold Flow (m_cold)',
                  formula: '(Q · 3600) / (Cp_cold · (Tc,out - Tc,in))',
                  value: `${Math.round(hxOutputs.requiredColdFlowKgh).toLocaleString()} kg/h`,
                },
                {
                  parameter: 'Terminal ΔT1 / ΔT2',
                  formula:
                    hxInputs.flowType === 'counter'
                      ? '(Th,in - Tc,out) / (Th,out - Tc,in)'
                      : '(Th,in - Tc,in) / (Th,out - Tc,out)',
                  value: `${hxOutputs.dt1C.toFixed(1)} °C / ${hxOutputs.dt2C.toFixed(1)} °C`,
                },
                {
                  parameter: 'Log Mean Temp Diff (LMTD)',
                  formula: '(ΔT1 - ΔT2) / ln(ΔT1 / ΔT2)',
                  value: hxOutputs.tempCrossValid ? `${hxOutputs.lmtdC.toFixed(2)} °C` : 'Temp Cross',
                },
                {
                  parameter: 'Clean Heat Transfer Area',
                  formula: '(Q · 1000) / (U · LMTD)',
                  value: `${hxOutputs.cleanAreaM2.toFixed(2)} m²`,
                },
                {
                  parameter: 'Design Area (with Margin)',
                  formula: 'A_clean · (1 + Margin%)',
                  value: `${hxOutputs.designAreaM2.toFixed(2)} m²`,
                  highlight: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 6. UNIVERSAL EQUIPMENT / SKID PACKAGE */}
      {activeCalc === 'universal_equipment' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
              Universal Equipment &amp; Skid Load Parameters
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Equipment / Skid Package Description
              </label>
              <input
                type="text"
                value={univInputs.equipmentLabel}
                onChange={(e) =>
                  setUnivInputs((p) => ({ ...p, equipmentLabel: e.target.value }))
                }
                maxLength={120}
                placeholder="e.g., RO Skid, Dosing Package, Chiller, Mixer, Instrument Rack"
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label="Active Units / Trains"
                value={univInputs.unitCount}
                min={1}
                step={1}
                onChange={(v) => setUnivInputs((p) => ({ ...p, unitCount: v }))}
              />
              <NumericField
                label="Rated Power / Unit (kW)"
                value={univInputs.ratedPowerPerUnitKw}
                min={0}
                step={0.5}
                onChange={(v) => setUnivInputs((p) => ({ ...p, ratedPowerPerUnitKw: v }))}
              />
              <NumericField
                label="Avg Load Factor (%)"
                value={univInputs.loadFactorPct}
                min={0}
                max={120}
                step={1}
                onChange={(v) => setUnivInputs((p) => ({ ...p, loadFactorPct: v }))}
              />
              <NumericField
                label="Motor / Drive Eff. (%)"
                value={univInputs.driveEfficiencyPct}
                min={20}
                max={99}
                step={0.5}
                onChange={(v) => setUnivInputs((p) => ({ ...p, driveEfficiencyPct: v }))}
              />
              <NumericField
                label="Aux / Instrument Load (kW)"
                value={univInputs.auxControlLoadKw}
                min={0}
                step={0.5}
                onChange={(v) => setUnivInputs((p) => ({ ...p, auxControlLoadKw: v }))}
              />
              <NumericField
                label="Operating Hours / yr"
                value={univInputs.operatingHoursPerYear}
                min={0}
                max={8760}
                step={100}
                onChange={(v) => setUnivInputs((p) => ({ ...p, operatingHoursPerYear: v }))}
              />
              <NumericField
                label="Electricity Tariff ($/kWh)"
                value={univInputs.electricityTariffUsd}
                min={0}
                step={0.01}
                onChange={(v) => setUnivInputs((p) => ({ ...p, electricityTariffUsd: v }))}
              />
              <NumericField
                label="Annual Maint. & Parts ($/yr)"
                value={univInputs.annualMaintenanceUsd}
                min={0}
                step={250}
                onChange={(v) => setUnivInputs((p) => ({ ...p, annualMaintenanceUsd: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 text-xs text-slate-500 dark:text-slate-400">
              <p>
                Applicable to any rotating asset, chiller, dryer, dosing unit, PLC/telemetry rack,
                or integrated modular skid package. Verify starting kVA/inrush and standby unit
                rotation separately.
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCarryToRoi({
                    baselineOpexUsd: univOutputs.totalAnnualOperatingCostUsd,
                    note: 'Applied skid annual operating cost (energy + maintenance) as Baseline OPEX in the CAPEX / ROI model.',
                  })
                }
                className="self-start text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                Use total OPEX in CAPEX / ROI Model →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Installed Nameplate"
                value={`${univOutputs.totalNameplateKw.toFixed(1)} kW`}
              />
              <MetricTile
                label="Total Electrical Draw"
                value={`${univOutputs.totalElectricalDrawKw.toFixed(2)} kW`}
              />
              <MetricTile
                label="Daily Avg Energy"
                value={`${Math.round(univOutputs.dailyEnergyKwh).toLocaleString()} kWh`}
              />
              <MetricTile
                label="Annual Total OPEX"
                value={`$${Math.round(univOutputs.totalAnnualOperatingCostUsd).toLocaleString()}`}
              />
            </div>

            <FormulaTable
              title={`Load & OPEX Breakdown · ${univInputs.equipmentLabel || 'Equipment Skid'}`}
              rows={[
                {
                  parameter: 'Installed Nameplate Capacity',
                  formula: 'Units · Rated kW',
                  value: `${univOutputs.totalNameplateKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Active Process Load',
                  formula: 'Nameplate · Load Factor%',
                  value: `${univOutputs.activeProcessKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Total Electrical Draw (incl. Aux)',
                  formula: '(Active Load / Drive Eff.) + Aux kW',
                  value: `${univOutputs.totalElectricalDrawKw.toFixed(2)} kW`,
                },
                {
                  parameter: 'Annual Energy Consumption',
                  formula: 'Total Draw · Operating Hours',
                  value: `${Math.round(univOutputs.annualEnergyKwh).toLocaleString()} kWh/yr`,
                },
                {
                  parameter: 'Annual Electricity Cost',
                  formula: 'Annual Energy · Tariff',
                  value: `$${Math.round(univOutputs.annualElectricityCostUsd).toLocaleString()}/yr`,
                },
                {
                  parameter: 'Annual Maintenance & Consumables',
                  formula: 'User Baseline Input',
                  value: `$${Math.round(univInputs.annualMaintenanceUsd).toLocaleString()}/yr`,
                },
                {
                  parameter: 'Total Annual Operating Cost',
                  formula: 'Electricity Cost + Maintenance',
                  value: `$${Math.round(univOutputs.totalAnnualOperatingCostUsd).toLocaleString()}/yr`,
                  highlight: true,
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* 7. CAPEX / ROI / NPV / TCO */}
      {activeCalc === 'roi_tco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
              Investment &amp; Benefit Inputs (Illustrative Scenario)
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumericField
                label="Initial CAPEX ($)"
                value={roiInputs.initialCapexUsd}
                min={0}
                step={500}
                onChange={(v) => setRoiInputs((p) => ({ ...p, initialCapexUsd: v }))}
              />
              <NumericField
                label="Baseline OPEX ($/yr)"
                value={roiInputs.baselineAnnualOpexUsd}
                min={0}
                step={500}
                onChange={(v) => setRoiInputs((p) => ({ ...p, baselineAnnualOpexUsd: v }))}
              />
              <NumericField
                label="Energy Savings ($/yr)"
                value={roiInputs.annualEnergySavingsUsd}
                min={0}
                step={250}
                onChange={(v) => setRoiInputs((p) => ({ ...p, annualEnergySavingsUsd: v }))}
              />
              <NumericField
                label="Maint. Savings ($/yr)"
                value={roiInputs.annualMaintenanceSavingsUsd}
                min={0}
                step={250}
                onChange={(v) => setRoiInputs((p) => ({ ...p, annualMaintenanceSavingsUsd: v }))}
              />
              <NumericField
                label="Downtime Avoided ($/yr)"
                value={roiInputs.annualDowntimeReductionUsd}
                min={0}
                step={250}
                onChange={(v) => setRoiInputs((p) => ({ ...p, annualDowntimeReductionUsd: v }))}
              />
              <NumericField
                label="Salvage Value ($)"
                value={roiInputs.salvageValueUsd}
                min={0}
                step={250}
                onChange={(v) => setRoiInputs((p) => ({ ...p, salvageValueUsd: v }))}
              />
              <NumericField
                label="Horizon (Years)"
                value={roiInputs.projectYears}
                min={1}
                max={20}
                step={1}
                onChange={(v) => setRoiInputs((p) => ({ ...p, projectYears: v }))}
              />
              <NumericField
                label="Discount Rate WACC (%)"
                value={roiInputs.discountRatePct}
                min={0}
                max={40}
                step={0.5}
                onChange={(v) => setRoiInputs((p) => ({ ...p, discountRatePct: v }))}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Results reflect an illustrative financial scenario conditioned strictly on the supplied
              inputs; field verification and sensitivity analysis are recommended before capital
              commitment.
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricTile
                label="Simple Payback"
                value={
                  Number.isFinite(roiOutputs.simplePaybackYears)
                    ? `${roiOutputs.simplePaybackYears.toFixed(2)} yrs`
                    : 'N/A'
                }
              />
              <MetricTile
                label="Net Present Value"
                value={`$${Math.round(roiOutputs.npvUsd).toLocaleString()}`}
                positive={roiOutputs.npvUsd >= 0}
              />
              <MetricTile
                label="IRR"
                value={roiOutputs.irrPct !== null ? `${roiOutputs.irrPct.toFixed(1)}%` : 'N/A'}
              />
              <MetricTile
                label="Net TCO Savings"
                value={`$${Math.round(roiOutputs.netTcoSavingsUsd).toLocaleString()}`}
                positive={roiOutputs.netTcoSavingsUsd >= 0}
              />
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between gap-4 mb-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Cumulative Undiscounted Cash Flow ({roiInputs.projectYears}-Year Horizon)
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  ROI: {roiOutputs.totalRoiPct.toFixed(1)}%
                </span>
              </div>

              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Cumulative cash flow chart"
              >
                <line
                  x1={padL}
                  y1={zeroY}
                  x2={svgW - padR}
                  y2={zeroY}
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-700"
                  strokeDasharray="4 4"
                />
                <text
                  x={padL - 8}
                  y={zeroY + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  $0
                </text>

                <polyline
                  fill="none"
                  stroke="#0F4C81"
                  strokeWidth="2.5"
                  points={chartPoints
                    .map((pt, idx) => {
                      const x =
                        padL +
                        (chartPoints.length > 1
                          ? (idx / (chartPoints.length - 1)) * innerW
                          : 0);
                      const y = padT + ((maxVal - pt.cumulativeUsd) / valSpan) * innerH;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />

                {chartPoints.map((pt, idx) => {
                  const x =
                    padL +
                    (chartPoints.length > 1
                      ? (idx / (chartPoints.length - 1)) * innerW
                      : 0);
                  const y = padT + ((maxVal - pt.cumulativeUsd) / valSpan) * innerH;
                  return (
                    <g key={pt.year}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        fill={pt.cumulativeUsd >= 0 ? '#16A34A' : '#0F4C81'}
                      />
                      <text
                        x={x}
                        y={svgH - 8}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] font-mono"
                      >
                        Y{pt.year}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">TCO Component ({roiInputs.projectYears} yrs)</th>
                    <th className="px-4 py-2.5 font-medium text-right">Baseline Status Quo</th>
                    <th className="px-4 py-2.5 font-medium text-right">Proposed Solution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  <tr>
                    <td className="px-4 py-2.5">Initial CAPEX</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">$0</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      ${roiInputs.initialCapexUsd.toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Cumulative Operating &amp; Maintenance</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      ${Math.round(roiOutputs.baselineTcoUsd).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      $
                      {Math.round(
                        Math.max(0, roiInputs.baselineAnnualOpexUsd - roiOutputs.totalAnnualBenefitUsd) *
                          roiInputs.projectYears
                      ).toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5">Salvage Credit</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">$0</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      -${roiInputs.salvageValueUsd.toLocaleString()}
                    </td>
                  </tr>
                  <tr className="bg-slate-50/70 dark:bg-slate-800/40 font-semibold text-slate-900 dark:text-slate-100">
                    <td className="px-4 py-2.5">Total Cost of Ownership (TCO)</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      ${Math.round(roiOutputs.baselineTcoUsd).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      ${Math.round(roiOutputs.proposedTcoUsd).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FormulaTable: React.FC<{
  title: string;
  rows: { parameter: string; formula: string; value: string; highlight?: boolean }[];
}> = ({ title, rows }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
    <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
      {title}
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
          <tr>
            <th className="px-4 py-2.5 font-medium">Parameter</th>
            <th className="px-4 py-2.5 font-medium">Formula</th>
            <th className="px-4 py-2.5 font-medium text-right">Calculated Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
          {rows.map((row) => (
            <tr
              key={row.parameter}
              className={
                row.highlight
                  ? 'bg-slate-50/70 dark:bg-slate-800/40 font-semibold text-slate-900 dark:text-slate-100'
                  : undefined
              }
            >
              <td className="px-4 py-2.5 font-medium">{row.parameter}</td>
              <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {row.formula}
              </td>
              <td
                className={`px-4 py-2.5 text-right font-mono tabular-nums ${
                  row.highlight ? 'text-emerald-700 dark:text-emerald-400' : ''
                }`}
              >
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const NumericField: React.FC<{
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
}> = ({ label, value, min = 0, max, step = 1, onChange }) => (
  <div>
    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1 truncate">
      {label}
    </label>
    <input
      type="number"
      value={Number.isFinite(value) ? value : 0}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        const num = parseFloat(e.target.value);
        onChange(Number.isFinite(num) ? num : 0);
      }}
      className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
    />
  </div>
);

const MetricTile: React.FC<{ label: string; value: string; positive?: boolean }> = ({
  label,
  value,
  positive,
}) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{label}</div>
    <div
      className={`mt-1 text-base font-semibold font-mono tabular-nums truncate ${
        positive === true
          ? 'text-emerald-700 dark:text-emerald-400'
          : positive === false
          ? 'text-red-700 dark:text-red-400'
          : 'text-slate-900 dark:text-slate-100'
      }`}
    >
      {value}
    </div>
  </div>
);
