import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BUInputs,
  PNLMetrics,
  formatCompactEUR,
  formatEUR,
  formatNumber,
  formatPct,
  generateSensitivityCurve,
} from '../lib/pnlEngine';

interface ExecutiveChartsProps {
  inputs: BUInputs;
  metrics: PNLMetrics;
}

export const ExecutiveCharts: React.FC<ExecutiveChartsProps> = ({ inputs, metrics }) => {
  const [breakdownView, setBreakdownView] = useState<'waterfall' | 'stacked'>('waterfall');

  // Data for Chart 1: Revenue-to-EBIT Breakdown Bar Chart
  const rev = metrics.annualRevenue || 1;
  const breakdownItems = [
    {
      name: 'Annual BU Revenue',
      shortName: 'BU Revenue',
      amount: Math.round(metrics.annualRevenue),
      pctOfRev: 100,
      color: '#1B365D',
      category: 'Top-Line Billing',
    },
    {
      name: 'Direct Billed Cost',
      shortName: 'Direct Cost',
      amount: Math.round(metrics.directBilledCost),
      pctOfRev: Number(((metrics.directBilledCost / rev) * 100).toFixed(1)),
      color: '#475569',
      category: 'Productive Salary Cost',
    },
    {
      name: 'Bench Cost Leakage',
      shortName: 'Bench Leakage',
      amount: Math.round(metrics.unbilledBenchLeakage),
      pctOfRev: Number(metrics.benchLeakagePctOfRev.toFixed(1)),
      color: '#D97706',
      category: 'Unbilled Capacity Cost',
    },
    {
      name: 'Fixed BU Overhead',
      shortName: 'BU Overhead',
      amount: Math.round(inputs.fixedOverhead),
      pctOfRev: Number(((inputs.fixedOverhead / rev) * 100).toFixed(1)),
      color: '#64748B',
      category: 'Practice SG&A',
    },
    {
      name: 'Net BU EBIT',
      shortName: 'Net BU EBIT',
      amount: Math.round(metrics.netEbit),
      pctOfRev: Number(metrics.netOperatingMarginPct.toFixed(1)),
      color: metrics.netEbit >= 0 ? '#047857' : '#DC2626',
      category: 'Operating Profit',
    },
  ];

  // Stacked data comparing Total Revenue vs Cost & Profit Allocation
  const stackedAllocationData = [
    {
      group: 'Total Revenue',
      Revenue: Math.round(metrics.annualRevenue),
      DirectCost: 0,
      BenchLeakage: 0,
      FixedOverhead: 0,
      NetEBIT: 0,
    },
    {
      group: 'Revenue Allocation',
      Revenue: 0,
      DirectCost: Math.round(metrics.directBilledCost),
      BenchLeakage: Math.round(metrics.unbilledBenchLeakage),
      FixedOverhead: Math.round(inputs.fixedOverhead),
      NetEBIT: Math.max(0, Math.round(metrics.netEbit)),
    },
  ];

  // Data for Chart 2: Utilization Sensitivity Curve (70% to 94%)
  const sensitivityPoints = generateSensitivityCurve(inputs);
  const roundedBreakEven = Number(metrics.breakEvenUtilizationPct.toFixed(1));
  const currentEffectiveUtil = Number(metrics.effectiveUtilizationPct.toFixed(1));

  return (
    <div className="space-y-6">
      {/* Two-Column Executive Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* CHART 1: Revenue-to-EBIT Breakdown Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-semibold text-[#1B365D]">
                  Chart 1 · Revenue-to-EBIT Breakdown
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Decomposition of Annual BU Revenue into Direct Cost, Bench Leakage, Overhead &amp; EBIT
                </p>
              </div>

              {/* Clean Segmented View Toggle */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setBreakdownView('waterfall')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-xs transition-colors cursor-pointer whitespace-nowrap ${
                    breakdownView === 'waterfall'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Component Bars
                </button>
                <button
                  type="button"
                  onClick={() => setBreakdownView('stacked')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-xs transition-colors cursor-pointer whitespace-nowrap ${
                    breakdownView === 'stacked'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  100% Stack Reconciliation
                </button>
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {breakdownView === 'waterfall' ? (
                  <BarChart
                    data={breakdownItems}
                    margin={{ top: 12, right: 16, left: 8, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="shortName"
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => formatCompactEUR(Number(val))}
                      tick={{ fontSize: 11, fill: '#475569', fontFamily: 'DM Sans, Plus Jakarta Sans, sans-serif' }}
                      axisLine={false}
                      tickLine={false}
                      width={66}
                    />
                    <ReferenceLine y={0} stroke="#94A3B8" />
                    <Tooltip
                      cursor={{ fill: '#F1F5F9' }}
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const item = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 shadow-md rounded p-3 text-xs">
                            <div className="font-semibold text-[#1B365D]">{item.name}</div>
                            <div className="text-[11px] text-slate-500 mb-2">{item.category}</div>
                            <div className="flex items-center justify-between gap-4 font-mono-tabular">
                              <span className="text-slate-500">Amount:</span>
                              <span className="font-bold text-slate-900">
                                {formatEUR(item.amount)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 font-mono-tabular mt-1">
                              <span className="text-slate-500">Share of Revenue:</span>
                              <span className="font-semibold text-slate-700">
                                {formatPct(item.pctOfRev, 1)}
                              </span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={56}>
                      {breakdownItems.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <BarChart
                    data={stackedAllocationData}
                    margin={{ top: 12, right: 16, left: 8, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="group"
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => formatCompactEUR(Number(val))}
                      tick={{ fontSize: 11, fill: '#475569', fontFamily: 'DM Sans, Plus Jakarta Sans, sans-serif' }}
                      axisLine={false}
                      tickLine={false}
                      width={66}
                    />
                    <Tooltip
                      cursor={{ fill: '#F1F5F9' }}
                      formatter={(val: unknown) => [formatEUR(Number(val ?? 0)), '']}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        fontSize: '12px',
                        fontFamily: 'DM Sans, Plus Jakarta Sans, sans-serif',
                      }}
                    />
                    <Bar dataKey="Revenue" stackId="a" fill="#1B365D" name="Annual BU Revenue" maxBarSize={72} />
                    <Bar dataKey="DirectCost" stackId="a" fill="#475569" name="Direct Billed Cost" maxBarSize={72} />
                    <Bar dataKey="BenchLeakage" stackId="a" fill="#D97706" name="Bench Cost Leakage" maxBarSize={72} />
                    <Bar dataKey="FixedOverhead" stackId="a" fill="#64748B" name="Fixed BU Overhead" maxBarSize={72} />
                    <Bar dataKey="NetEBIT" stackId="a" fill="#047857" name="Net BU EBIT" maxBarSize={72} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4-Part Revenue Allocation Mini-Bar & Legend */}
          <div className="mt-4 pt-3.5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-tabular">
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Direct Billed Cost</span>
              <span className="font-semibold text-slate-800">
                {formatPct((metrics.directBilledCost / rev) * 100, 1)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Bench Leakage</span>
              <span className="font-semibold text-amber-700">
                {formatPct(metrics.benchLeakagePctOfRev, 1)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Fixed Overhead</span>
              <span className="font-semibold text-slate-700">
                {formatPct((inputs.fixedOverhead / rev) * 100, 1)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-sans block text-[11px]">Net BU EBIT Share</span>
              <span
                className={`font-bold ${
                  metrics.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {formatPct(metrics.netOperatingMarginPct, 1)}
              </span>
            </div>
          </div>
        </div>

        {/* CHART 2: Utilization Sensitivity Curve (70% to 94%) */}
        <div
          id="sensitivity"
          className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-semibold text-[#1B365D]">
                  Chart 2 · Utilization Sensitivity Curve (70% – 94%)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Net BU EBIT (€) across utilization states at {inputs.fte} FTE &amp;{' '}
                  {formatEUR(inputs.dailyBillingRate)}/day
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono-tabular">
                <span className="text-amber-700 font-medium">
                  Break-Even: {formatPct(metrics.breakEvenUtilizationPct, 1)}
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-[#1B365D] font-semibold">
                  Current: {formatPct(metrics.effectiveUtilizationPct, 1)}
                </span>
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={sensitivityPoints}
                  margin={{ top: 14, right: 20, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="utilizationPct"
                    type="number"
                    domain={[70, 94]}
                    ticks={[70, 74, 78, 82, 85, 87, 90, 94]}
                    tickFormatter={(val) => `${val}%`}
                    tick={{ fontSize: 11, fill: '#334155', fontFamily: 'DM Sans, Plus Jakarta Sans, sans-serif' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val) => formatCompactEUR(Number(val))}
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'DM Sans, Plus Jakarta Sans, sans-serif' }}
                    axisLine={false}
                    tickLine={false}
                    width={66}
                  />
                  {/* Zero EBIT line */}
                  <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="4 4" />

                  {/* Vertical Break-Even Utilization Marker (shown when within or near 70-94% range) */}
                  <ReferenceLine
                    x={Math.min(94, Math.max(70, roundedBreakEven))}
                    stroke="#D97706"
                    strokeWidth={1.75}
                    strokeDasharray="4 3"
                    label={{
                      value:
                        roundedBreakEven < 70
                          ? `Break-Even (${roundedBreakEven}% <70%)`
                          : `Break-Even ${roundedBreakEven}%`,
                      position: 'insideTopLeft',
                      fill: '#B45309',
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  />

                  {/* Vertical Current Utilization Marker */}
                  <ReferenceLine
                    x={Math.min(94, Math.max(70, currentEffectiveUtil))}
                    stroke="#1B365D"
                    strokeWidth={2}
                    label={{
                      value: `Current ${currentEffectiveUtil}%`,
                      position: 'insideBottomRight',
                      fill: '#1B365D',
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  />

                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 shadow-md rounded p-3 text-xs font-mono-tabular">
                          <div className="font-sans font-semibold text-[#1B365D] mb-1.5">
                            Utilization Rate: {pt.utilizationPct}%
                          </div>
                          <div className="flex items-center justify-between gap-5">
                            <span className="text-slate-500 font-sans">Annual Revenue:</span>
                            <span className="font-medium text-slate-900">
                              {formatEUR(pt.revenue)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5 mt-1">
                            <span className="text-slate-500 font-sans">Bench Cost Leakage:</span>
                            <span className="font-medium text-amber-700">
                              {formatEUR(pt.benchLeakage)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5 mt-1 pt-1 border-t border-slate-100">
                            <span className="text-slate-600 font-sans font-medium">Net BU EBIT:</span>
                            <span
                              className={`font-bold ${
                                pt.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {formatEUR(pt.netEbit)} ({formatPct(pt.netMarginPct, 1)})
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="netEbit"
                    name="Net BU EBIT"
                    stroke="#047857"
                    strokeWidth={2.5}
                    dot={{ r: 2.5, fill: '#047857', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#1B365D', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Slope: <strong>+{formatEUR(metrics.totalCapacityDays * 0.01 * inputs.dailyBillingRate)}</strong>{' '}
              EBIT per +1.0% utilization point
            </span>
            <span className="font-mono-tabular text-slate-800">
              Break-even threshold: <strong>{formatPct(metrics.breakEvenUtilizationPct, 2)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Deterministic Consulting P&L Statement Waterfall Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="text-sm font-semibold text-[#1B365D]">
              Deterministic Business Unit P&amp;L Statement &amp; Formula Audit Ledger
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Salaried consulting capacity accounting: 100% of capacity days ({formatNumber(metrics.totalCapacityDays)} days) are paid regardless of utilization
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-600">
            Billed: <strong>{formatNumber(metrics.billedDays, 1)} d</strong> · Bench:{' '}
            <strong>{formatNumber(metrics.benchDays, 1)} d</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 bg-slate-50/40">
                <th className="py-2.5 px-5">P&amp;L Line Item</th>
                <th className="py-2.5 px-4">Deterministic Formula</th>
                <th className="py-2.5 px-4 text-right">Volume / Basis</th>
                <th className="py-2.5 px-4 text-right">Amount (€)</th>
                <th className="py-2.5 px-5 text-right">% of Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs">
              <tr className="bg-slate-50/40 font-semibold text-slate-900">
                <td className="py-3 px-5">Annual BU Revenue</td>
                <td className="py-3 px-4 font-mono-tabular text-[11px] text-slate-600 font-normal">
                  Billed Days × Avg Daily Billing Rate
                </td>
                <td className="py-3 px-4 text-right font-mono-tabular text-slate-600 font-normal">
                  {formatNumber(metrics.billedDays, 1)} d × {formatEUR(inputs.dailyBillingRate)}
                </td>
                <td className="py-3 px-4 text-right font-mono-tabular text-[#1B365D]">
                  {formatEUR(metrics.annualRevenue)}
                </td>
                <td className="py-3 px-5 text-right font-mono-tabular">100.0%</td>
              </tr>

              <tr className="hover:bg-slate-50/60">
                <td className="py-2.5 px-5 text-slate-700 pl-8">
                  Direct Billed Delivery Cost
                </td>
                <td className="py-2.5 px-4 font-mono-tabular text-[11px] text-slate-500">
                  Billed Days × Loaded Cost per Day
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-500">
                  {formatNumber(metrics.billedDays, 1)} d × {formatEUR(inputs.loadedCostPerDay)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-800">
                  -{formatEUR(metrics.directBilledCost)}
                </td>
                <td className="py-2.5 px-5 text-right font-mono-tabular text-slate-600">
                  {formatPct((metrics.directBilledCost / rev) * 100, 1)}
                </td>
              </tr>

              <tr className="hover:bg-slate-50/60">
                <td className="py-2.5 px-5 text-amber-800 font-medium pl-8">
                  Unbilled Bench Cost Leakage
                </td>
                <td className="py-2.5 px-4 font-mono-tabular text-[11px] text-slate-500">
                  Bench Days × Loaded Cost per Day
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-500">
                  {formatNumber(metrics.benchDays, 1)} d × {formatEUR(inputs.loadedCostPerDay)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-amber-700 font-medium">
                  -{formatEUR(metrics.unbilledBenchLeakage)}
                </td>
                <td className="py-2.5 px-5 text-right font-mono-tabular text-amber-700 font-medium">
                  {formatPct(metrics.benchLeakagePctOfRev, 1)}
                </td>
              </tr>

              <tr className="hover:bg-slate-50/60 font-medium text-slate-800">
                <td className="py-2.5 px-5">Total Delivery Salary Cost</td>
                <td className="py-2.5 px-4 font-mono-tabular text-[11px] text-slate-500 font-normal">
                  Total Capacity Days × Loaded Cost per Day
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-500 font-normal">
                  {formatNumber(metrics.totalCapacityDays)} d × {formatEUR(inputs.loadedCostPerDay)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular">
                  -{formatEUR(metrics.totalDeliverySalaryCost)}
                </td>
                <td className="py-2.5 px-5 text-right font-mono-tabular">
                  {formatPct((metrics.totalDeliverySalaryCost / rev) * 100, 1)}
                </td>
              </tr>

              <tr className="bg-slate-50/70 font-semibold text-slate-900">
                <td className="py-3 px-5">Gross Profit (Practice Contribution)</td>
                <td className="py-3 px-4 font-mono-tabular text-[11px] text-slate-600 font-normal">
                  Annual BU Revenue − Total Delivery Salary Cost
                </td>
                <td className="py-3 px-4 text-right font-mono-tabular text-slate-600 font-normal">
                  {formatEUR(metrics.dailyContributionSpread)}/d billed spread
                </td>
                <td className="py-3 px-4 text-right font-mono-tabular">
                  {formatEUR(metrics.grossProfit)}
                </td>
                <td className="py-3 px-5 text-right font-mono-tabular">
                  {formatPct(metrics.grossMarginPct, 1)}
                </td>
              </tr>

              <tr className="hover:bg-slate-50/60">
                <td className="py-2.5 px-5 text-slate-700 pl-8">
                  Fixed BU Annual Overhead
                </td>
                <td className="py-2.5 px-4 font-mono-tabular text-[11px] text-slate-500">
                  Practice management, offices &amp; SG&amp;A allocation
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-500">
                  {formatEUR(inputs.fixedOverhead / (inputs.fte || 1))} / FTE
                </td>
                <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-800">
                  -{formatEUR(inputs.fixedOverhead)}
                </td>
                <td className="py-2.5 px-5 text-right font-mono-tabular text-slate-600">
                  {formatPct((inputs.fixedOverhead / rev) * 100, 1)}
                </td>
              </tr>

              <tr className="bg-[#1B365D]/5 font-bold text-slate-900">
                <td className="py-3.5 px-5 text-[#1B365D]">
                  Net BU Operating Profit (EBIT)
                </td>
                <td className="py-3.5 px-4 font-mono-tabular text-[11px] text-slate-600 font-normal">
                  Gross Profit − Fixed BU Overhead
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-slate-600 font-normal">
                  {formatEUR(metrics.ebitPerConsultant)} EBIT / FTE
                </td>
                <td
                  className={`py-3.5 px-4 text-right font-mono-tabular text-sm ${
                    metrics.netEbit >= 0 ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {formatEUR(metrics.netEbit)}
                </td>
                <td
                  className={`py-3.5 px-5 text-right font-mono-tabular text-sm ${
                    metrics.netOperatingMarginPct >= 0 ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {formatPct(metrics.netOperatingMarginPct, 1)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
