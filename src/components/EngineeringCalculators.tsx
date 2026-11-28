import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Save } from 'lucide-react';
import {
  INDUSTRY_VERTICALS,
  type PumpCalcInputs,
  type PumpCalcOutputs,
  type RoiCalcInputs,
  type RoiCalcOutputs,
} from '../types/vtba';

interface EngineeringCalculatorsProps {
  industry: string;
  isAuthenticated: boolean;
  onSendToAdvisor: (contextTitle: string, contextSummary: string, suggestedIndustry: string) => void;
  onSaveAssessment: (payload: {
    title: string;
    type: 'pump_hydraulics' | 'roi_tco';
    industry: string;
    summaryMetric: string;
    inputs: Record<string, number | string>;
    outputs: Record<string, number | string>;
  }) => Promise<void>;
}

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
  let fHigh = npvAt(high);
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1e-4) return mid * 100;
    if (fLow * fMid <= 0) {
      high = mid;
      fHigh = fMid;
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

export const EngineeringCalculators: React.FC<EngineeringCalculatorsProps> = ({
  industry: defaultIndustry,
  isAuthenticated,
  onSendToAdvisor,
  onSaveAssessment,
}) => {
  const [activeCalc, setActiveCalc] = useState<'pump' | 'roi'>('pump');
  const [calcIndustry, setCalcIndustry] = useState(defaultIndustry);
  const [assessmentTitle, setAssessmentTitle] = useState('Cooling Water Pump VFD Retrofit');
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
  const roiOutputs = useMemo(() => computeRoiAnalysis(roiInputs), [roiInputs]);

  const handleSave = async () => {
    if (!isAuthenticated) {
      setSaveFeedback('Please sign in with Google in the top bar to save assessments.');
      return;
    }
    setSaving(true);
    setSaveFeedback(null);
    try {
      if (activeCalc === 'pump') {
        await onSaveAssessment({
          title: assessmentTitle || 'Centrifugal Pump Hydraulics',
          type: 'pump_hydraulics',
          industry: calcIndustry,
          summaryMetric: `${pumpOutputs.electricalPowerKw.toFixed(1)} kW · $${Math.round(
            pumpOutputs.annualCostSavingsUsd
          ).toLocaleString()}/yr potential savings`,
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
      } else {
        await onSaveAssessment({
          title: assessmentTitle || 'Industrial CAPEX/ROI Scenario',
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
      setSaveFeedback('Assessment saved to your workspace.');
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : 'Unable to save assessment.');
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyzeWithVtba = () => {
    if (activeCalc === 'pump') {
      const summary = [
        `Assessment Type: Centrifugal Pump Hydraulic & Energy Calculation`,
        `Title: ${assessmentTitle}`,
        `Industry: ${calcIndustry}`,
        `User-Supplied Operating Inputs:`,
        `- Flow Rate (Q): ${pumpInputs.flowRateM3h} m3/h`,
        `- Total Dynamic Head (H): ${pumpInputs.totalHeadM} m`,
        `- Fluid Specific Gravity (SG): ${pumpInputs.specificGravity}`,
        `- Current Pump Efficiency (eta_p): ${pumpInputs.pumpEfficiencyPct}%`,
        `- Motor Efficiency (eta_m): ${pumpInputs.motorEfficiencyPct}%`,
        `- Target Upgraded Pump Efficiency: ${pumpInputs.upgradedEfficiencyPct}%`,
        `- Operating Hours: ${pumpInputs.operatingHoursPerYear} hr/yr`,
        `- Electricity Tariff: $${pumpInputs.electricityTariffUsd}/kWh`,
        `Calculated Results (Standard Hydraulic Equations):`,
        `- Hydraulic Power (P_h): ${pumpOutputs.hydraulicPowerKw.toFixed(2)} kW`,
        `- Shaft Power (P_s): ${pumpOutputs.shaftPowerKw.toFixed(2)} kW`,
        `- Electrical Input Power (P_e): ${pumpOutputs.electricalPowerKw.toFixed(2)} kW`,
        `- Specific Energy Consumption: ${pumpOutputs.specificEnergyKwhPerM3.toFixed(3)} kWh/m3`,
        `- Baseline Annual Energy Cost: $${Math.round(pumpOutputs.annualEnergyCostUsd).toLocaleString()}/yr`,
        `- Upgraded Electrical Power: ${pumpOutputs.upgradedElectricalPowerKw.toFixed(2)} kW`,
        `- Estimated Annual Energy Cost Savings: $${Math.round(pumpOutputs.annualCostSavingsUsd).toLocaleString()}/yr (${Math.round(pumpOutputs.annualEnergySavingsKwh).toLocaleString()} kWh/yr)`,
      ].join('\n');
      onSendToAdvisor(assessmentTitle || 'Pump Hydraulic Calculation', summary, calcIndustry);
    } else {
      const annualRoiPct =
        roiInputs.initialCapexUsd > 0
          ? (roiOutputs.totalAnnualBenefitUsd / roiInputs.initialCapexUsd) * 100
          : 0;
      const directCashSavingsUsd =
        roiInputs.annualEnergySavingsUsd + roiInputs.annualMaintenanceSavingsUsd;
      const summary = [
        `Assessment Type: Industrial CAPEX / OPEX / ROI / NPV / TCO Financial Model`,
        `Title: ${assessmentTitle}`,
        `Industry: ${calcIndustry}`,
        `User-Supplied Scenario Inputs (Unverified Assumptions):`,
        `- Initial CAPEX: $${roiInputs.initialCapexUsd.toLocaleString()}`,
        `- Baseline Annual OPEX: $${roiInputs.baselineAnnualOpexUsd.toLocaleString()}/yr`,
        `- Direct Cash Savings (Energy + Maintenance): $${directCashSavingsUsd.toLocaleString()}/yr ($${roiInputs.annualEnergySavingsUsd.toLocaleString()} energy + $${roiInputs.annualMaintenanceSavingsUsd.toLocaleString()} maintenance)`,
        `- Avoided Production/Downtime Loss Value: $${roiInputs.annualDowntimeReductionUsd.toLocaleString()}/yr`,
        `- Evaluation Horizon: ${roiInputs.projectYears} years`,
        `- Discount Rate (WACC): ${roiInputs.discountRatePct}%`,
        `- End-of-Life Salvage Value: $${roiInputs.salvageValueUsd.toLocaleString()}`,
        `Calculated Results (Plain-Text Formula Basis):`,
        `- Total Annual Net Benefit = Direct Cash Savings + Avoided Downtime Loss = $${Math.round(roiOutputs.totalAnnualBenefitUsd).toLocaleString()}/yr`,
        `- Simple Payback Period = CAPEX / Annual Net Benefit = ${Number.isFinite(roiOutputs.simplePaybackYears) ? roiOutputs.simplePaybackYears.toFixed(2) + ' years' : 'N/A'}`,
        `- Annual ROI (Annual Net Benefit / CAPEX x 100%) = ${annualRoiPct.toFixed(1)}%/yr`,
        `- Undiscounted Multi-Year Total ROI ((Total Benefit - CAPEX) / CAPEX x 100%) = ${roiOutputs.totalRoiPct.toFixed(1)}% over ${roiInputs.projectYears} years`,
        `- Net Present Value (NPV at ${roiInputs.discountRatePct}% WACC over ${roiInputs.projectYears} yrs): $${Math.round(roiOutputs.npvUsd).toLocaleString()}`,
        `- Internal Rate of Return (IRR): ${roiOutputs.irrPct !== null ? roiOutputs.irrPct.toFixed(1) + '%' : 'N/A'}`,
        `- ${roiInputs.projectYears}-Year Net TCO Savings: $${Math.round(roiOutputs.netTcoSavingsUsd).toLocaleString()}`,
      ].join('\n');
      onSendToAdvisor(assessmentTitle || 'CAPEX/ROI Financial Model', summary, calcIndustry);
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
      {/* Header & Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Engineering &amp; Financial Assessment Workbench
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Transparent engineering equations and CAPEX/OPEX/TCO financial modeling with explicit assumptions.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setActiveCalc('pump')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeCalc === 'pump'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Pump Hydraulics &amp; Energy
          </button>
          <button
            type="button"
            onClick={() => setActiveCalc('roi')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeCalc === 'roi'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            CAPEX / ROI / NPV / TCO
          </button>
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
            onChange={(e) => setAssessmentTitle(e.target.value)}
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
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Case'}
          </button>
          <button
            type="button"
            onClick={handleAnalyzeWithVtba}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0c3d68] transition-colors whitespace-nowrap"
          >
            Analyze with VTBA
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {saveFeedback && (
        <div className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
          {saveFeedback}
        </div>
      )}

      {activeCalc === 'pump' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inputs Panel */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-[#0F4C81] dark:text-sky-400" />
              Operating Input Parameters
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

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <div className="font-medium text-slate-700 dark:text-slate-300">
                Assumptions &amp; Missing Field Checks
              </div>
              <p>
                Assumes steady-state operation at fixed duty point and constant fluid density (ρ =
                1000 × SG kg/m³). Verify NPSHa margin, viscosity correction (HI standard), and system
                curve friction before selecting hardware.
              </p>
            </div>
          </div>

          {/* Transparent Outputs & Equations */}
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

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100">
                Transparent Calculation Breakdown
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
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Hydraulic Power (Ph)</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">
                        (ρ · g · Q · H) / 3,600,000
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {pumpOutputs.hydraulicPowerKw.toFixed(2)} kW
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Shaft Power (Ps)</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">Ph / ηp</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {pumpOutputs.shaftPowerKw.toFixed(2)} kW
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Electrical Input (Pe)</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">Ps / ηm</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {pumpOutputs.electricalPowerKw.toFixed(2)} kW
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Baseline Annual Energy</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">Pe · Hours</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {Math.round(pumpOutputs.annualEnergyKwh).toLocaleString()} kWh/yr
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Baseline Annual Cost</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">Energy · Tariff</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        ${Math.round(pumpOutputs.annualEnergyCostUsd).toLocaleString()}/yr
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">Upgraded Power (η_target)</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">Ph / (η_target · ηm)</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                        {pumpOutputs.upgradedElectricalPowerKw.toFixed(2)} kW
                      </td>
                    </tr>
                    <tr className="bg-slate-50/70 dark:bg-slate-800/40 font-semibold text-slate-900 dark:text-slate-100">
                      <td className="px-4 py-2.5">Potential Annual Savings</td>
                      <td className="px-4 py-2.5 font-mono text-[11px]">(Pe - Pe_up) · Hrs · Tariff</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        ${Math.round(pumpOutputs.annualCostSavingsUsd).toLocaleString()}/yr
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ROI Inputs */}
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
              Results below reflect an illustrative financial scenario conditioned strictly on the
              supplied inputs; field verification and sensitivity analysis are recommended before
              capital commitment.
            </div>
          </div>

          {/* Financial KPIs & Cash Flow Curve */}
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

            {/* SVG Cumulative Cash Flow Curve */}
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
                {/* Zero baseline */}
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

                {/* Polyline */}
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

                {/* Data Points & Year Labels */}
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

            {/* TCO Comparison Table */}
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
