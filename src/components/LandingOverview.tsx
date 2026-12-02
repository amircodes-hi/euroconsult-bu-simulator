import React from 'react';
import { ArrowRight, Check, Copy, Download, ExternalLink } from 'lucide-react';
import {
  BUInputs,
  PNLMetrics,
  SCENARIO_PRESETS,
  ScenarioPreset,
  calculatePNL,
  formatEUR,
  formatPct,
} from '../lib/pnlEngine';

interface LandingOverviewProps {
  activePresetId: string | null;
  activeMetrics: PNLMetrics;
  activeInputs: BUInputs;
  onSelectPreset: (preset: ScenarioPreset, scrollToSim?: boolean) => void;
  onJumpToSimulator: () => void;
  onDownloadCSV: () => void;
  onCopyMarkdown: () => void;
  copiedMarkdown: boolean;
}

export const LandingOverview: React.FC<LandingOverviewProps> = ({
  activePresetId,
  activeMetrics,
  activeInputs,
  onSelectPreset,
  onJumpToSimulator,
  onDownloadCSV,
  onCopyMarkdown,
  copiedMarkdown,
}) => {
  return (
    <section id="overview" className="border-b border-slate-200 bg-white">
      {/* 1. Simple, Spacious Hero Section */}
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 pt-14 pb-12 lg:pt-20 lg:pb-16 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-slate-500 mb-5">
          <span className="text-[#1B365D] font-semibold">EuroConsult Practice Economics</span>
          <span aria-hidden="true">·</span>
          <span>Naples–Milan Corridor Case Study</span>
          <span aria-hidden="true">·</span>
          <span>Deterministic P&amp;L Model</span>
        </div>

        <h1
          className="font-display font-bold text-[#1B365D] tracking-tight leading-[1.12] max-w-4xl mx-auto mb-6"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
        >
          Model Consulting Unit P&amp;L, Day-Rates, and Utilization in Real Time
        </h1>

        <p className="text-slate-600 text-lg lg:text-xl leading-relaxed max-w-2xl mx-auto mb-9 font-normal">
          A straightforward financial simulator for Management Consulting Analysts, Junior Business
          Managers, and PMO Directors to stress-test salaried headcount, bench leakage, and
          operating margins.
        </p>

        {/* Primary & Secondary Hero Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onJumpToSimulator}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#1B365D] hover:bg-[#132744] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Launch Interactive Simulator</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onDownloadCSV}
            className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Download Scenario P&amp;L (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onCopyMarkdown}
            className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedMarkdown ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" />
                <span className="text-emerald-800">Summary Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600" />
                <span>Copy Executive Summary</span>
              </>
            )}
          </button>
        </div>

        {/* Clean 4-Metric Snapshot Strip */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6 text-left max-w-4xl mx-auto">
          <div>
            <div className="text-xs font-medium text-slate-500">Active Scenario Revenue</div>
            <div className="text-2xl font-bold text-[#1B365D] tabular-nums mt-1">
              {formatEUR(activeMetrics.annualRevenue)}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {activeInputs.fte} FTE at {formatPct(activeMetrics.effectiveUtilizationPct, 1)} util
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Gross Profit &amp; Margin</div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {formatPct(activeMetrics.grossMarginPct, 1)}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {formatEUR(activeMetrics.grossProfit)} practice contribution
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Unbilled Bench Leakage</div>
            <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
              {formatEUR(activeMetrics.unbilledBenchLeakage)}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {formatPct(activeMetrics.benchLeakagePctOfRev, 1)} of annual revenue
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Net Operating Profit (EBIT)</div>
            <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
              {formatEUR(activeMetrics.netEbit)}
            </div>
            <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {formatPct(activeMetrics.netOperatingMarginPct, 1)} operating margin
            </div>
          </div>
        </div>
      </div>

      {/* 2. Simple 3-Pillar Overview ("How It Works") */}
      <div className="bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-xs font-semibold text-[#1B365D] mb-2">01. Capacity &amp; Day-Rates</div>
              <h2 className="text-base font-semibold text-slate-900 mb-2">
                Salaried Practice Economics
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Adjust consultant headcount (5–60 FTE), working days, client billing rates, and
                loaded daily costs. Salary costs are incurred across 100% of capacity days.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#1B365D] mb-2">
                02. Utilization &amp; Bench Leakage
              </div>
              <h2 className="text-base font-semibold text-slate-900 mb-2">
                Break-Even &amp; Sensitivity Analysis
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Track exact break-even utilization and see how every +2% gain in utilization or AI
                PMO scheduling lift flows directly to Gross Profit and Net EBIT.
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#1B365D] mb-2">
                03. Corridor Case Study Presets
              </div>
              <h2 className="text-base font-semibold text-slate-900 mb-2">
                Naples–Milan Growth Benchmarks
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Compare Year 0 Baseline (15 FTE), Year 2 Scale (35 FTE), and Year 3 Target (45 FTE)
                side by side, then export boardroom-ready CSVs or Markdown memos.
              </p>
            </div>
          </div>

          {/* 3 Clean Case-Study Preset Cards */}
          <div className="mt-10 pt-8 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base font-semibold text-[#1B365D]">
                  Start with a Naples–Milan Corridor Scenario Preset
                </h3>
                <p className="text-sm text-slate-500">
                  Select a milestone below to load its parameters into the simulator
                </p>
              </div>
              <a
                href="https://github.com/amircodes-hi/euroconsult-growth-pack"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:underline"
              >
                <span>View Companion Case Study Repository</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SCENARIO_PRESETS.map((preset) => {
                const m = calculatePNL(preset.inputs);
                const isSelected = activePresetId === preset.id;
                return (
                  <div
                    key={preset.id}
                    className={`bg-white rounded-lg border p-5 flex flex-col justify-between transition-colors ${
                      isSelected ? 'border-[#1B365D]' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-500 mb-1">
                        {preset.corridorStage}
                      </div>
                      <h4 className="text-base font-semibold text-slate-900 mb-2">{preset.name}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {preset.description}
                      </p>
                    </div>

                    <div>
                      <div className="pt-3 pb-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-slate-400 block">Revenue</span>
                          <span className="font-semibold text-slate-900">
                            {formatEUR(m.annualRevenue)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Util · Rate</span>
                          <span className="font-semibold text-slate-900">
                            {preset.inputs.baseUtilizationPct}% · €{preset.inputs.dailyBillingRate}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Net EBIT</span>
                          <span className="font-semibold text-emerald-700">
                            {formatEUR(m.netEbit)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectPreset(preset, true)}
                        className={`w-full py-2.5 px-4 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[#1B365D] text-white'
                            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        <span>
                          {isSelected ? 'Active Scenario · Open Simulator' : 'Load Scenario in Simulator'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
