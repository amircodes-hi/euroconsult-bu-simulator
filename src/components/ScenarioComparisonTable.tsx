import React from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  BUInputs,
  PNLMetrics,
  SCENARIO_PRESETS,
  ScenarioPreset,
  calculatePNL,
  formatEUR,
  formatNumber,
  formatPct,
} from '../lib/pnlEngine';

interface ScenarioComparisonTableProps {
  activeInputs: BUInputs;
  activeMetrics: PNLMetrics;
  activePresetId: string | null;
  onSelectPreset: (preset: ScenarioPreset) => void;
  onDownloadCSV: () => void;
  onCopyMarkdown: () => void;
  copiedMarkdown: boolean;
}

export const ScenarioComparisonTable: React.FC<ScenarioComparisonTableProps> = ({
  activeInputs,
  activeMetrics,
  activePresetId,
  onSelectPreset,
  onDownloadCSV,
  onCopyMarkdown,
  copiedMarkdown,
}) => {
  const presetColumns = SCENARIO_PRESETS.map((preset) => ({
    preset,
    metrics: calculatePNL(preset.inputs),
  }));

  return (
    <section id="corridor-comparison" className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Deep Navy Header with Export Actions */}
      <div className="bg-[#1B365D] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold tracking-wide">
            Side-by-Side Scenario Comparison · Naples–Milan Corridor Matrix
          </h2>
          <p className="text-xs text-slate-200 mt-0.5">
            Benchmarking Year 0 Baseline, Year 2 Scale, and Year 3 Target against your Current Custom Scenario
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-slate-100 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedMarkdown ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-emerald-800 font-semibold">Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-700" />
                <span>Copy Executive Summary (Markdown)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownloadCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Scenario P&amp;L (CSV)</span>
          </button>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs">
              <th className="py-3.5 px-5 font-semibold text-slate-700 min-w-[230px]">
                P&amp;L Dimension / Metric
              </th>
              {presetColumns.map(({ preset }) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <th key={preset.id} className="py-3.5 px-4 text-right min-w-[185px]">
                    <div className="flex flex-col items-end">
                      <span className="font-semibold text-slate-900">{preset.shortLabel}</span>
                      <span className="text-[11px] font-normal text-slate-500 mt-0.5">
                        {preset.inputs.fte} FTE · {preset.inputs.baseUtilizationPct}% · €
                        {preset.inputs.dailyBillingRate}/d
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectPreset(preset)}
                        className={`mt-1.5 text-[11px] font-medium underline cursor-pointer ${
                          isSelected
                            ? 'text-emerald-700 font-semibold no-underline'
                            : 'text-[#1B365D] hover:text-slate-900'
                        }`}
                      >
                        {isSelected ? 'Loaded in Simulator' : 'Load Preset'}
                      </button>
                    </div>
                  </th>
                );
              })}
              <th className="py-3.5 px-5 text-right min-w-[205px] bg-[#1B365D]/5">
                <div className="flex flex-col items-end">
                  <span className="font-bold text-[#1B365D]">Current Custom Scenario</span>
                  <span className="text-[11px] font-normal text-slate-600 mt-0.5 font-mono-tabular">
                    {activeInputs.fte} FTE · {formatPct(activeMetrics.effectiveUtilizationPct, 1)} · €
                    {activeInputs.dailyBillingRate}/d
                  </span>
                  <span className="mt-1.5 text-[11px] font-medium text-slate-500">
                    {activePresetId
                      ? `Matches ${
                          SCENARIO_PRESETS.find((p) => p.id === activePresetId)?.shortLabel
                        }`
                      : 'Custom Live State'}
                  </span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/80 text-xs font-mono-tabular">
            {/* Headcount & Capacity */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Active Consultants (FTE) &amp; Capacity Days
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {preset.inputs.fte} FTE ({formatNumber(metrics.totalCapacityDays)} d)
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-900 bg-[#1B365D]/5">
                {activeInputs.fte} FTE ({formatNumber(activeMetrics.totalCapacityDays)} d)
              </td>
            </tr>

            {/* Effective Utilization & Billed Days */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Effective Utilization % (Billed Days)
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {formatPct(metrics.effectiveUtilizationPct, 1)} ({formatNumber(metrics.billedDays, 0)} d)
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-900 bg-[#1B365D]/5">
                {formatPct(activeMetrics.effectiveUtilizationPct, 1)} (
                {formatNumber(activeMetrics.billedDays, 1)} d)
              </td>
            </tr>

            {/* Daily Rate vs Loaded Cost */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Daily Billing Rate / Loaded Cost per Day
              </td>
              {presetColumns.map(({ preset }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {formatEUR(preset.inputs.dailyBillingRate)} / {formatEUR(preset.inputs.loadedCostPerDay)}
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-900 bg-[#1B365D]/5">
                {formatEUR(activeInputs.dailyBillingRate)} / {formatEUR(activeInputs.loadedCostPerDay)}
              </td>
            </tr>

            {/* Annual BU Revenue */}
            <tr className="bg-slate-50/60 font-semibold">
              <td className="py-3 px-5 font-sans text-slate-900">Annual BU Revenue (€)</td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-3 px-4 text-right text-[#1B365D]">
                  {formatEUR(metrics.annualRevenue)}
                </td>
              ))}
              <td className="py-3 px-5 text-right text-[#1B365D] font-bold bg-[#1B365D]/10">
                {formatEUR(activeMetrics.annualRevenue)}
              </td>
            </tr>

            {/* Unbilled Bench Cost Leakage (€ & % of Rev) */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-amber-800">
                Bench Cost Leakage (€ &amp; % of Revenue)
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-amber-700 font-medium">
                  {formatEUR(metrics.unbilledBenchLeakage)} ({formatPct(metrics.benchLeakagePctOfRev, 1)})
                </td>
              ))}
              <td className="py-2.5 px-5 text-right text-amber-700 font-semibold bg-[#1B365D]/5">
                {formatEUR(activeMetrics.unbilledBenchLeakage)} (
                {formatPct(activeMetrics.benchLeakagePctOfRev, 1)})
              </td>
            </tr>

            {/* Total Delivery Salary Cost */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Total Salaried Delivery Cost (100% Cap.)
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {formatEUR(metrics.totalDeliverySalaryCost)}
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-800 bg-[#1B365D]/5">
                {formatEUR(activeMetrics.totalDeliverySalaryCost)}
              </td>
            </tr>

            {/* Gross Profit & Gross Margin % */}
            <tr className="bg-slate-50/60 font-semibold">
              <td className="py-3 px-5 font-sans text-slate-900">
                Gross Profit (€ &amp; Gross Margin %)
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-3 px-4 text-right text-slate-900">
                  {formatEUR(metrics.grossProfit)} ({formatPct(metrics.grossMarginPct, 1)})
                </td>
              ))}
              <td className="py-3 px-5 text-right text-slate-900 font-bold bg-[#1B365D]/10">
                {formatEUR(activeMetrics.grossProfit)} ({formatPct(activeMetrics.grossMarginPct, 1)})
              </td>
            </tr>

            {/* Fixed BU Overhead */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Fixed BU Annual Overhead (€)
              </td>
              {presetColumns.map(({ preset }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {formatEUR(preset.inputs.fixedOverhead)}
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-800 bg-[#1B365D]/5">
                {formatEUR(activeInputs.fixedOverhead)}
              </td>
            </tr>

            {/* Net BU EBIT (€ & %) */}
            <tr className="bg-emerald-50/40 font-bold">
              <td className="py-3.5 px-5 font-sans text-[#1B365D]">
                Net BU Operating Profit / EBIT (€ &amp; %)
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td
                  key={preset.id}
                  className={`py-3.5 px-4 text-right ${
                    metrics.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {formatEUR(metrics.netEbit)} ({formatPct(metrics.netOperatingMarginPct, 1)})
                </td>
              ))}
              <td
                className={`py-3.5 px-5 text-right text-sm bg-[#1B365D]/10 ${
                  activeMetrics.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {formatEUR(activeMetrics.netEbit)} (
                {formatPct(activeMetrics.netOperatingMarginPct, 1)})
              </td>
            </tr>

            {/* Revenue per Consultant & Break-Even Utilization */}
            <tr className="hover:bg-slate-50/70">
              <td className="py-2.5 px-5 font-sans font-medium text-slate-700">
                Revenue per Consultant / Break-Even Util %
              </td>
              {presetColumns.map(({ preset, metrics }) => (
                <td key={preset.id} className="py-2.5 px-4 text-right text-slate-700">
                  {formatEUR(metrics.revenuePerConsultant)} · BE {formatPct(metrics.breakEvenUtilizationPct, 1)}
                </td>
              ))}
              <td className="py-2.5 px-5 text-right font-semibold text-slate-900 bg-[#1B365D]/5">
                {formatEUR(activeMetrics.revenuePerConsultant)} · BE{' '}
                {formatPct(activeMetrics.breakEvenUtilizationPct, 1)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
