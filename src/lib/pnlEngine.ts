export interface BUInputs {
  fte: number; // 5 to 60, default 45
  workingDays: number; // 180 to 230, default 215
  baseUtilizationPct: number; // 60 to 95, default 87
  dailyBillingRate: number; // €450 to €1,100, default €765
  loadedCostPerDay: number; // €250 to €600, default €415
  fixedOverhead: number; // €150,000 to €1,200,000, default €690,000
  aiProductivityLiftPct: number; // 0 to 5, default 0
}

export interface PNLMetrics {
  effectiveUtilizationPct: number;
  rawUncappedUtilizationPct: number;
  isUtilizationCapped: boolean;
  totalCapacityDays: number;
  billedDays: number;
  benchDays: number;
  annualRevenue: number;
  directBilledCost: number;
  unbilledBenchLeakage: number;
  benchLeakagePctOfRev: number;
  totalDeliverySalaryCost: number;
  grossProfit: number;
  grossMarginPct: number;
  netEbit: number;
  netOperatingMarginPct: number;
  revenuePerConsultant: number;
  ebitPerConsultant: number;
  breakEvenUtilizationPct: number;
  utilizationSafetyBufferPts: number;
  incrementalTwoPctGrossProfitImpact: number;
  aiLiftIncrementalEbit: number;
  dailyContributionSpread: number;
  dailyRealizedRatePerCapacityDay: number;
}

export interface ScenarioPreset {
  id: string;
  name: string;
  shortLabel: string;
  corridorStage: string;
  description: string;
  inputs: BUInputs;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'year-0',
    name: 'Year 0 — Baseline Hub (15 FTE)',
    shortLabel: 'Year 0 · Baseline Hub',
    corridorStage: 'Naples Delivery Hub Launch',
    description:
      'Initial Southern regional anchor with 15 salaried consultants, conservative 80% utilization, and foundational client pricing.',
    inputs: {
      fte: 15,
      workingDays: 215,
      baseUtilizationPct: 80,
      dailyBillingRate: 695,
      loadedCostPerDay: 400,
      fixedOverhead: 300000,
      aiProductivityLiftPct: 0,
    },
  },
  {
    id: 'year-2',
    name: 'Year 2 — Corridor Scale (35 FTE)',
    shortLabel: 'Year 2 · Corridor Scale',
    corridorStage: 'Naples–Milan Hybrid Deployment',
    description:
      'Mid-term corridor expansion connecting Naples engineering capacity with Milan enterprise accounts at 85% utilization.',
    inputs: {
      fte: 35,
      workingDays: 215,
      baseUtilizationPct: 85,
      dailyBillingRate: 740,
      loadedCostPerDay: 410,
      fixedOverhead: 560000,
      aiProductivityLiftPct: 0,
    },
  },
  {
    id: 'year-3',
    name: 'Year 3 — Target BU (45 FTE)',
    shortLabel: 'Year 3 · Target BU',
    corridorStage: 'Full Practice Maturity',
    description:
      'Target steady-state 45-consultant practice delivering €6.44M annual revenue, 37.6% gross margin, and 26.9% net EBIT margin.',
    inputs: {
      fte: 45,
      workingDays: 215,
      baseUtilizationPct: 87,
      dailyBillingRate: 765,
      loadedCostPerDay: 415,
      fixedOverhead: 690000,
      aiProductivityLiftPct: 0,
    },
  },
];

export const DEFAULT_INPUTS: BUInputs = {
  ...SCENARIO_PRESETS[2].inputs,
};

/**
 * Exact deterministic Management Consulting Business Unit P&L formulas
 */
export function calculatePNL(inputs: BUInputs): PNLMetrics {
  const rawUncappedUtilizationPct = inputs.baseUtilizationPct + inputs.aiProductivityLiftPct;
  const effectiveUtilizationPct = Math.min(95, Math.max(0, rawUncappedUtilizationPct));
  const isUtilizationCapped = rawUncappedUtilizationPct > 95;

  const effectiveUtilRatio = effectiveUtilizationPct / 100;

  // Capacity & Utilization Days
  const totalCapacityDays = inputs.fte * inputs.workingDays;
  const billedDays = totalCapacityDays * effectiveUtilRatio;
  const benchDays = totalCapacityDays * (1 - effectiveUtilRatio);

  // Revenue & Cost Components
  const annualRevenue = billedDays * inputs.dailyBillingRate;
  const directBilledCost = billedDays * inputs.loadedCostPerDay;
  const unbilledBenchLeakage = benchDays * inputs.loadedCostPerDay;
  const totalDeliverySalaryCost = totalCapacityDays * inputs.loadedCostPerDay;

  // Profit & Margin Metrics
  const grossProfit = annualRevenue - totalDeliverySalaryCost;
  const grossMarginPct = annualRevenue > 0 ? (grossProfit / annualRevenue) * 100 : 0;

  const netEbit = grossProfit - inputs.fixedOverhead;
  const netOperatingMarginPct = annualRevenue > 0 ? (netEbit / annualRevenue) * 100 : 0;

  const benchLeakagePctOfRev = annualRevenue > 0 ? (unbilledBenchLeakage / annualRevenue) * 100 : 0;

  // Unit & Break-Even Economics
  const revenuePerConsultant = inputs.fte > 0 ? annualRevenue / inputs.fte : 0;
  const ebitPerConsultant = inputs.fte > 0 ? netEbit / inputs.fte : 0;

  const maxTheoreticalRevenue = totalCapacityDays * inputs.dailyBillingRate;
  const breakEvenUtilizationPct =
    maxTheoreticalRevenue > 0
      ? ((totalDeliverySalaryCost + inputs.fixedOverhead) / maxTheoreticalRevenue) * 100
      : 0;

  const utilizationSafetyBufferPts = effectiveUtilizationPct - breakEvenUtilizationPct;

  // Sensitivity Lever Metrics
  const incrementalTwoPctGrossProfitImpact = totalCapacityDays * 0.02 * inputs.dailyBillingRate;

  // Compare with 0% AI lift to isolate the exact euro impact of the AI PMO lever
  const baseBilledDays = totalCapacityDays * (inputs.baseUtilizationPct / 100);
  const baseRevenue = baseBilledDays * inputs.dailyBillingRate;
  const aiLiftIncrementalEbit = annualRevenue - baseRevenue;

  const dailyContributionSpread = inputs.dailyBillingRate - inputs.loadedCostPerDay;
  const dailyRealizedRatePerCapacityDay =
    totalCapacityDays > 0 ? annualRevenue / totalCapacityDays : 0;

  return {
    effectiveUtilizationPct,
    rawUncappedUtilizationPct,
    isUtilizationCapped,
    totalCapacityDays,
    billedDays,
    benchDays,
    annualRevenue,
    directBilledCost,
    unbilledBenchLeakage,
    benchLeakagePctOfRev,
    totalDeliverySalaryCost,
    grossProfit,
    grossMarginPct,
    netEbit,
    netOperatingMarginPct,
    revenuePerConsultant,
    ebitPerConsultant,
    breakEvenUtilizationPct,
    utilizationSafetyBufferPts,
    incrementalTwoPctGrossProfitImpact,
    aiLiftIncrementalEbit,
    dailyContributionSpread,
    dailyRealizedRatePerCapacityDay,
  };
}

export interface SensitivityPoint {
  utilizationPct: number;
  revenue: number;
  netEbit: number;
  netMarginPct: number;
  benchLeakage: number;
  grossProfit: number;
}

/**
 * Generates utilization sensitivity curve points from 70% to 94% (step 1%)
 * plus ensures current effective utilization & break-even are represented cleanly.
 */
export function generateSensitivityCurve(inputs: BUInputs): SensitivityPoint[] {
  const points: SensitivityPoint[] = [];
  for (let util = 70; util <= 94; util += 1) {
    const m = calculatePNL({
      ...inputs,
      baseUtilizationPct: util,
      aiProductivityLiftPct: 0,
    });
    points.push({
      utilizationPct: util,
      revenue: Math.round(m.annualRevenue),
      netEbit: Math.round(m.netEbit),
      netMarginPct: Number(m.netOperatingMarginPct.toFixed(2)),
      benchLeakage: Math.round(m.unbilledBenchLeakage),
      grossProfit: Math.round(m.grossProfit),
    });
  }
  return points;
}

/**
 * Currency & percentage formatters (European consulting standard in Euros)
 */
export function formatEUR(value: number, decimals = 0): string {
  const absVal = Math.abs(value);
  const formatted = new Intl.NumberFormat('en-IE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absVal);
  return value < 0 ? `-€${formatted}` : `€${formatted}`;
}

export function formatCompactEUR(value: number): string {
  const absVal = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (absVal >= 1_000_000) {
    return `${sign}€${(absVal / 1_000_000).toFixed(2)}M`;
  }
  if (absVal >= 1_000) {
    return `${sign}€${(absVal / 1_000).toFixed(0)}k`;
  }
  return `${sign}€${absVal.toFixed(0)}`;
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Generates downloadable CSV string comparing active scenario and all 3 Corridor presets
 */
export function generateScenarioCSV(activeInputs: BUInputs, activeLabel: string): string {
  const activeMetrics = calculatePNL(activeInputs);
  const presetCalculators = SCENARIO_PRESETS.map((p) => ({
    preset: p,
    metrics: calculatePNL(p.inputs),
  }));

  const rows: string[][] = [
    [
      'Metric / Parameter',
      'Unit',
      activeLabel,
      ...presetCalculators.map((p) => p.preset.name),
    ],
    [
      'Active Consultants (FTE)',
      'FTE',
      String(activeInputs.fte),
      ...presetCalculators.map((p) => String(p.preset.inputs.fte)),
    ],
    [
      'Working Capacity Days / Year',
      'Days',
      String(activeInputs.workingDays),
      ...presetCalculators.map((p) => String(p.preset.inputs.workingDays)),
    ],
    [
      'Base Utilization Rate',
      '%',
      activeInputs.baseUtilizationPct.toFixed(1),
      ...presetCalculators.map((p) => p.preset.inputs.baseUtilizationPct.toFixed(1)),
    ],
    [
      'AI PMO Productivity Lift',
      '%',
      activeInputs.aiProductivityLiftPct.toFixed(1),
      ...presetCalculators.map((p) => p.preset.inputs.aiProductivityLiftPct.toFixed(1)),
    ],
    [
      'Effective Utilization Rate',
      '%',
      activeMetrics.effectiveUtilizationPct.toFixed(1),
      ...presetCalculators.map((p) => p.metrics.effectiveUtilizationPct.toFixed(1)),
    ],
    [
      'Average Client Daily Billing Rate',
      'EUR',
      activeInputs.dailyBillingRate.toFixed(2),
      ...presetCalculators.map((p) => p.preset.inputs.dailyBillingRate.toFixed(2)),
    ],
    [
      'Average Loaded Consultant Cost / Day',
      'EUR',
      activeInputs.loadedCostPerDay.toFixed(2),
      ...presetCalculators.map((p) => p.preset.inputs.loadedCostPerDay.toFixed(2)),
    ],
    [
      'Total Capacity Days',
      'Days',
      activeMetrics.totalCapacityDays.toFixed(1),
      ...presetCalculators.map((p) => p.metrics.totalCapacityDays.toFixed(1)),
    ],
    [
      'Billed Client Days',
      'Days',
      activeMetrics.billedDays.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.billedDays.toFixed(2)),
    ],
    [
      'Unbilled Bench Days',
      'Days',
      activeMetrics.benchDays.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.benchDays.toFixed(2)),
    ],
    [
      'Annual BU Revenue',
      'EUR',
      activeMetrics.annualRevenue.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.annualRevenue.toFixed(2)),
    ],
    [
      'Direct Billed Delivery Cost',
      'EUR',
      activeMetrics.directBilledCost.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.directBilledCost.toFixed(2)),
    ],
    [
      'Unbilled Bench Cost Leakage',
      'EUR',
      activeMetrics.unbilledBenchLeakage.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.unbilledBenchLeakage.toFixed(2)),
    ],
    [
      'Bench Cost Leakage (% of Revenue)',
      '%',
      activeMetrics.benchLeakagePctOfRev.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.benchLeakagePctOfRev.toFixed(2)),
    ],
    [
      'Total Delivery Salary Cost',
      'EUR',
      activeMetrics.totalDeliverySalaryCost.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.totalDeliverySalaryCost.toFixed(2)),
    ],
    [
      'Gross Profit',
      'EUR',
      activeMetrics.grossProfit.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.grossProfit.toFixed(2)),
    ],
    [
      'Gross Margin %',
      '%',
      activeMetrics.grossMarginPct.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.grossMarginPct.toFixed(2)),
    ],
    [
      'Fixed BU Annual Overhead',
      'EUR',
      activeInputs.fixedOverhead.toFixed(2),
      ...presetCalculators.map((p) => p.preset.inputs.fixedOverhead.toFixed(2)),
    ],
    [
      'Net BU Operating Profit (EBIT)',
      'EUR',
      activeMetrics.netEbit.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.netEbit.toFixed(2)),
    ],
    [
      'Net Operating Margin (EBIT %)',
      '%',
      activeMetrics.netOperatingMarginPct.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.netOperatingMarginPct.toFixed(2)),
    ],
    [
      'Revenue per Consultant',
      'EUR',
      activeMetrics.revenuePerConsultant.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.revenuePerConsultant.toFixed(2)),
    ],
    [
      'Break-Even Utilization Rate',
      '%',
      activeMetrics.breakEvenUtilizationPct.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.breakEvenUtilizationPct.toFixed(2)),
    ],
    [
      'Incremental +2% Utilization Gross Profit Impact',
      'EUR',
      activeMetrics.incrementalTwoPctGrossProfitImpact.toFixed(2),
      ...presetCalculators.map((p) => p.metrics.incrementalTwoPctGrossProfitImpact.toFixed(2)),
    ],
  ];

  return rows
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

/**
 * Generates boardroom-ready Markdown Executive Summary for slides or investment memos
 */
export function generateExecutiveMarkdown(inputs: BUInputs, activeLabel: string): string {
  const m = calculatePNL(inputs);
  return `# EuroConsult — Business Unit P&L & Utilization Executive Memo
**Active Scenario:** ${activeLabel}

## 1. Operating Capacity & Pricing Parameters
- **Active Consultants (FTE):** ${inputs.fte} FTE
- **Working Capacity Days / Year:** ${inputs.workingDays} days (${formatNumber(m.totalCapacityDays)} total capacity days)
- **Effective Utilization Rate:** ${formatPct(m.effectiveUtilizationPct, 1)} (Base: ${formatPct(inputs.baseUtilizationPct, 1)} + AI PMO Lift: +${formatPct(inputs.aiProductivityLiftPct, 1)})
- **Billed vs. Bench Days:** ${formatNumber(m.billedDays, 1)} billed days / ${formatNumber(m.benchDays, 1)} bench days
- **Client Daily Billing Rate:** ${formatEUR(inputs.dailyBillingRate)}/day
- **Loaded Consultant Cost:** ${formatEUR(inputs.loadedCostPerDay)}/day (Daily spread: ${formatEUR(m.dailyContributionSpread)}/day)
- **Fixed BU Annual Overhead:** ${formatEUR(inputs.fixedOverhead)}

## 2. Business Unit P&L Performance
| P&L Line Item | Amount (€) | % of Revenue | Notes |
| :--- | ---: | ---: | :--- |
| **Annual BU Revenue** | **${formatEUR(m.annualRevenue)}** | **100.0%** | ${formatEUR(m.revenuePerConsultant)} / FTE |
| Direct Billed Delivery Cost | ${formatEUR(m.directBilledCost)} | ${formatPct((m.directBilledCost / (m.annualRevenue || 1)) * 100, 1)} | ${formatNumber(m.billedDays, 1)} billed days × ${formatEUR(inputs.loadedCostPerDay)} |
| Unbilled Bench Cost Leakage | ${formatEUR(m.unbilledBenchLeakage)} | ${formatPct(m.benchLeakagePctOfRev, 1)} | ${formatNumber(m.benchDays, 1)} unbilled days × ${formatEUR(inputs.loadedCostPerDay)} |
| **Total Delivery Salary Cost** | **${formatEUR(m.totalDeliverySalaryCost)}** | **${formatPct((m.totalDeliverySalaryCost / (m.annualRevenue || 1)) * 100, 1)}** | 100% salaried capacity (${formatNumber(m.totalCapacityDays)} days) |
| **Gross Profit** | **${formatEUR(m.grossProfit)}** | **${formatPct(m.grossMarginPct, 1)}** | Revenue minus Total Delivery Salary Cost |
| Fixed BU Overhead | ${formatEUR(inputs.fixedOverhead)} | ${formatPct((inputs.fixedOverhead / (m.annualRevenue || 1)) * 100, 1)} | Practice leadership, real estate & SG&A |
| **Net BU Operating Profit (EBIT)** | **${formatEUR(m.netEbit)}** | **${formatPct(m.netOperatingMarginPct, 1)}** | ${formatEUR(m.ebitPerConsultant)} EBIT / FTE |

## 3. Unit Economics & PMO Sensitivity Levers
- **Break-Even Utilization Rate:** ${formatPct(m.breakEvenUtilizationPct, 1)} (${m.utilizationSafetyBufferPts >= 0 ? `+${m.utilizationSafetyBufferPts.toFixed(1)} pts above break-even` : `${m.utilizationSafetyBufferPts.toFixed(1)} pts below break-even`})
- **Incremental +2% Utilization Lift Impact:** +${formatEUR(m.incrementalTwoPctGrossProfitImpact)} pure Gross Profit & EBIT expansion
- **AI PMO Admin & Bench Reduction Impact (+${formatPct(inputs.aiProductivityLiftPct, 1)}):** +${formatEUR(m.aiLiftIncrementalEbit)} incremental annual EBIT
`;
}
