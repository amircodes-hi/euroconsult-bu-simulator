import React from 'react';
import { BUInputs, PNLMetrics, formatEUR, formatNumber, formatPct } from '../lib/pnlEngine';

interface KPIRibbonProps {
  metrics: PNLMetrics;
  inputs: BUInputs;
  activeLabel: string;
}

export const KPIRibbon: React.FC<KPIRibbonProps> = ({ metrics, inputs, activeLabel }) => {
  // Semantic thresholds for consulting practice margins (paired with explicit text labels for accessibility)
  const getGrossMarginStatus = (gm: number) => {
    if (gm >= 35) return { text: 'Target Tier (≥35%)', colorClass: 'text-emerald-700' };
    if (gm >= 25) return { text: 'Moderate (25–35%)', colorClass: 'text-amber-700' };
    return { text: 'Compressed (<25%)', colorClass: 'text-red-700' };
  };

  const getBenchLeakageStatus = (leakagePct: number) => {
    if (leakagePct <= 9) return { text: 'Controlled (≤9% Rev)', colorClass: 'text-emerald-700' };
    if (leakagePct <= 14) return { text: 'Elevated (9–14% Rev)', colorClass: 'text-amber-700' };
    return { text: 'High Leakage (>14% Rev)', colorClass: 'text-red-700' };
  };

  const getEbitMarginStatus = (ebitPct: number) => {
    if (ebitPct >= 20) return { text: 'Outperforming (≥20%)', colorClass: 'text-emerald-700' };
    if (ebitPct >= 10) return { text: 'Viable (10–20%)', colorClass: 'text-amber-700' };
    if (ebitPct >= 0) return { text: 'Sub-Scale (0–10%)', colorClass: 'text-amber-700' };
    return { text: 'Operating Loss (<0%)', colorClass: 'text-red-700' };
  };

  const getBreakEvenStatus = (bufferPts: number) => {
    if (bufferPts >= 15) return { text: `+${bufferPts.toFixed(1)} pts safety buffer`, colorClass: 'text-emerald-700' };
    if (bufferPts >= 5) return { text: `+${bufferPts.toFixed(1)} pts buffer`, colorClass: 'text-amber-700' };
    if (bufferPts >= 0) return { text: `Thin buffer (+${bufferPts.toFixed(1)} pts)`, colorClass: 'text-amber-700' };
    return { text: `${bufferPts.toFixed(1)} pts below break-even`, colorClass: 'text-red-700' };
  };

  const gmStatus = getGrossMarginStatus(metrics.grossMarginPct);
  const benchStatus = getBenchLeakageStatus(metrics.benchLeakagePctOfRev);
  const ebitStatus = getEbitMarginStatus(metrics.netOperatingMarginPct);
  const beStatus = getBreakEvenStatus(metrics.utilizationSafetyBufferPts);

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Deep Navy Boardroom Header Bar */}
      <div className="bg-[#1B365D] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold tracking-wide">Real-Time Business Unit KPI Ribbon</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-slate-200">{activeLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200 font-mono-tabular">
          <span>{inputs.fte} FTE</span>
          <span aria-hidden="true">·</span>
          <span>{formatNumber(metrics.totalCapacityDays)} Capacity Days</span>
          <span aria-hidden="true">·</span>
          <span>
            Effective Util: {formatPct(metrics.effectiveUtilizationPct, 1)}
            {inputs.aiProductivityLiftPct > 0
              ? ` (${formatPct(inputs.baseUtilizationPct, 1)} + ${formatPct(inputs.aiProductivityLiftPct, 1)} AI Lift)`
              : ''}
          </span>
        </div>
      </div>

      {/* 6-Column Executive KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {/* 1. Annual BU Revenue (€) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Annual BU Revenue</div>
            <div className="text-xl lg:text-2xl font-bold text-[#1B365D] font-mono-tabular mt-1.5 tracking-tight">
              {formatEUR(metrics.annualRevenue)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 font-mono-tabular flex items-center justify-between">
            <span>{formatNumber(metrics.billedDays, 1)} billed days</span>
            <span>@ {formatEUR(inputs.dailyBillingRate)}/d</span>
          </div>
        </div>

        {/* 2. Gross Profit (€ & %) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500">Gross Profit</span>
              <span className={`text-xs font-semibold font-mono-tabular ${gmStatus.colorClass}`}>
                {formatPct(metrics.grossMarginPct, 1)}
              </span>
            </div>
            <div
              className={`text-xl lg:text-2xl font-bold font-mono-tabular mt-1.5 tracking-tight ${
                metrics.grossProfit >= 0 ? 'text-slate-900' : 'text-red-700'
              }`}
            >
              {formatEUR(metrics.grossProfit)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs flex items-center justify-between">
            <span className={`font-medium ${gmStatus.colorClass}`}>{gmStatus.text}</span>
          </div>
        </div>

        {/* 3. Bench Cost Leakage (€ & % of Rev) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-medium text-slate-500">Bench Cost Leakage</span>
              <span className={`text-xs font-semibold font-mono-tabular ${benchStatus.colorClass}`}>
                {formatPct(metrics.benchLeakagePctOfRev, 1)} Rev
              </span>
            </div>
            <div className="text-xl lg:text-2xl font-bold text-amber-700 font-mono-tabular mt-1.5 tracking-tight">
              {formatEUR(metrics.unbilledBenchLeakage)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs flex items-center justify-between">
            <span className="text-slate-500 font-mono-tabular">
              {formatNumber(metrics.benchDays, 1)} unbilled days
            </span>
            <span className={`font-medium ${benchStatus.colorClass}`}>
              { formatPct(100 - metrics.effectiveUtilizationPct, 1) } bench
            </span>
          </div>
        </div>

        {/* 4. Net BU Operating Profit / EBIT (€ & %) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between bg-slate-50/60">
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#1B365D]">Net BU EBIT</span>
              <span className={`text-xs font-bold font-mono-tabular ${ebitStatus.colorClass}`}>
                {formatPct(metrics.netOperatingMarginPct, 1)}
              </span>
            </div>
            <div
              className={`text-xl lg:text-2xl font-bold font-mono-tabular mt-1.5 tracking-tight ${
                metrics.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {formatEUR(metrics.netEbit)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-200/80 text-xs flex items-center justify-between">
            <span className={`font-medium ${ebitStatus.colorClass}`}>{ebitStatus.text}</span>
          </div>
        </div>

        {/* 5. Revenue per Consultant (€) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Revenue per Consultant</div>
            <div className="text-xl lg:text-2xl font-bold text-slate-900 font-mono-tabular mt-1.5 tracking-tight">
              {formatEUR(metrics.revenuePerConsultant)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 font-mono-tabular flex items-center justify-between">
            <span>EBIT / FTE:</span>
            <span className={metrics.ebitPerConsultant >= 0 ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
              {formatEUR(metrics.ebitPerConsultant)}
            </span>
          </div>
        </div>

        {/* 6. Break-Even Utilization Rate (%) */}
        <div className="p-4 lg:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Break-Even Utilization</div>
            <div className="text-xl lg:text-2xl font-bold text-slate-900 font-mono-tabular mt-1.5 tracking-tight">
              {formatPct(metrics.breakEvenUtilizationPct, 1)}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs flex items-center justify-between">
            <span className={`font-medium font-mono-tabular ${beStatus.colorClass}`}>
              {beStatus.text}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
