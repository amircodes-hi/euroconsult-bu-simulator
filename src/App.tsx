/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { ControlsPanel } from './components/ControlsPanel';
import { ExecutiveCharts } from './components/ExecutiveCharts';
import { KPIRibbon } from './components/KPIRibbon';
import { LandingOverview } from './components/LandingOverview';
import { ScenarioComparisonTable } from './components/ScenarioComparisonTable';
import {
  BUInputs,
  DEFAULT_INPUTS,
  SCENARIO_PRESETS,
  ScenarioPreset,
  calculatePNL,
  formatEUR,
  formatNumber,
  formatPct,
  generateExecutiveMarkdown,
  generateScenarioCSV,
} from './lib/pnlEngine';

export default function App() {
  const [inputs, setInputs] = useState<BUInputs>(DEFAULT_INPUTS);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [showMarkdownModal, setShowMarkdownModal] = useState(false);

  // Determine whether current inputs match one of the 3 calibrated Corridor Case Study presets
  const activePreset = useMemo(() => {
    return (
      SCENARIO_PRESETS.find(
        (p) =>
          p.inputs.fte === inputs.fte &&
          p.inputs.workingDays === inputs.workingDays &&
          p.inputs.baseUtilizationPct === inputs.baseUtilizationPct &&
          p.inputs.dailyBillingRate === inputs.dailyBillingRate &&
          p.inputs.loadedCostPerDay === inputs.loadedCostPerDay &&
          p.inputs.fixedOverhead === inputs.fixedOverhead &&
          p.inputs.aiProductivityLiftPct === inputs.aiProductivityLiftPct
      ) || null
    );
  }, [inputs]);

  const activeLabel = activePreset
    ? activePreset.name
    : `Custom BU Scenario (${inputs.fte} FTE · ${formatPct(
        Math.min(95, inputs.baseUtilizationPct + inputs.aiProductivityLiftPct),
        1
      )} Util)`;

  const metrics = useMemo(() => calculatePNL(inputs), [inputs]);
  const markdownSummary = useMemo(
    () => generateExecutiveMarkdown(inputs, activeLabel),
    [inputs, activeLabel]
  );

  const handleSelectPreset = (preset: ScenarioPreset, scrollToSim = false) => {
    setInputs({ ...preset.inputs });
    if (scrollToSim) {
      handleJumpToSection('simulator-workspace');
    }
  };

  const handleResetDefault = () => {
    setInputs({ ...DEFAULT_INPUTS });
  };

  const handleJumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadCSV = () => {
    const csvContent = generateScenarioCSV(inputs, activeLabel);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = activePreset ? activePreset.id : `custom-${inputs.fte}fte`;
    link.setAttribute('download', `euroconsult-pnl-${slug}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownSummary);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 2500);
    } catch {
      // Fallback: open clean modal with pre-selected text if clipboard API is restricted
      setShowMarkdownModal(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: 3 Zones separated by gap-8 (Wordmark — 4-5 Single-line Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 bg-[#1B365D] text-white border-b border-[#132744]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-15 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleJumpToSection('overview');
            }}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            EuroConsult
          </a>

          {/* Zone 2: 4–5 clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-200">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('overview');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Executive Brief
            </a>
            <a
              href="#simulator-workspace"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('simulator-workspace');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              P&amp;L Simulator
            </a>
            <a
              href="#sensitivity"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('sensitivity');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sensitivity Curve
            </a>
            <a
              href="#corridor-comparison"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('corridor-comparison');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Corridor Matrix
            </a>
            <a
              href="#executive-memo"
              onClick={(e) => {
                e.preventDefault();
                handleJumpToSection('executive-memo');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Methodology &amp; Memo
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#1B365D] bg-white hover:bg-slate-100 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Download Scenario P&amp;L (CSV)
            </button>
          </div>
        </div>
      </header>

      {/* Executive Landing Overview Section */}
      <LandingOverview
        activePresetId={activePreset?.id ?? null}
        activeMetrics={metrics}
        activeInputs={inputs}
        onSelectPreset={handleSelectPreset}
        onJumpToSimulator={() => handleJumpToSection('simulator-workspace')}
        onDownloadCSV={handleDownloadCSV}
        onCopyMarkdown={handleCopyMarkdown}
        copiedMarkdown={copiedMarkdown}
      />

      {/* Main Boardroom Simulator Workspace */}
      <main
        id="simulator-workspace"
        className="flex-1 max-w-[1440px] w-full mx-auto px-6 lg:px-10 py-8 space-y-8"
      >
        {/* Top Real-Time KPI Summary Ribbon */}
        <KPIRibbon metrics={metrics} inputs={inputs} activeLabel={activeLabel} />

        {/* Primary 12-Column Interactive Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Columns: Interactive Sliders, Direct Numeric Inputs & AI PMO Lever */}
          <div className="lg:col-span-4">
            <ControlsPanel
              inputs={inputs}
              metrics={metrics}
              activePresetId={activePreset?.id ?? null}
              onChangeInputs={setInputs}
              onSelectPreset={handleSelectPreset}
              onResetDefault={handleResetDefault}
            />
          </div>

          {/* Right 8 Columns: Executive Visualizations + Deterministic P&L Waterfall Table */}
          <div className="lg:col-span-8">
            <ExecutiveCharts inputs={inputs} metrics={metrics} />
          </div>
        </div>

        {/* Side-by-Side Scenario Comparison Table */}
        <ScenarioComparisonTable
          activeInputs={inputs}
          activeMetrics={metrics}
          activePresetId={activePreset?.id ?? null}
          onSelectPreset={handleSelectPreset}
          onDownloadCSV={handleDownloadCSV}
          onCopyMarkdown={handleCopyMarkdown}
          copiedMarkdown={copiedMarkdown}
        />

        {/* Executive Memo & Deterministic Formula Reference Section */}
        <section
          id="executive-memo"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left 7 Columns: Live Markdown Executive Summary Preview */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-sm font-semibold text-[#1B365D]">
                    Boardroom Executive Summary Memo (Slide &amp; Investment Committee Ready)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Auto-generated Markdown briefing synchronized with your active P&amp;L parameters
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyMarkdown}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B365D] hover:bg-[#132744] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedMarkdown ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Executive Summary (Markdown)</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCSV}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <pre className="bg-slate-50 border border-slate-200/90 rounded p-4 text-xs font-mono-tabular text-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[340px]">
                {markdownSummary}
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Formatted for Markdown-compatible decks, Notion, or steering memos</span>
              <span className="font-mono-tabular text-slate-700">
                Active Net EBIT: <strong>{formatEUR(metrics.netEbit)}</strong> (
                {formatPct(metrics.netOperatingMarginPct, 1)})
              </span>
            </div>
          </div>

          {/* Right 5 Columns: Consulting Practice Economics Methodology & Definitions */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="pb-3.5 mb-4 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-[#1B365D]">
                  Practice Economics &amp; Deterministic Accounting Rules
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Why utilization sensitivity dominates salaried management consulting P&amp;Ls
                </p>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">
                    01. Salaried Capacity Commitment vs. Bench Leakage
                  </div>
                  <p>
                    Unlike contractor networks, a salaried practice incurs 100% of consultant salary
                    costs across all capacity days ({formatNumber(metrics.totalCapacityDays)} days).
                    Every unbilled bench day ({formatNumber(metrics.benchDays, 1)} days) converts
                    directly into <strong>{formatEUR(metrics.unbilledBenchLeakage)}</strong> of
                    unrecovered cost leakage.
                  </p>
                </div>

                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">
                    02. Asymmetric Operating Leverage above Break-Even
                  </div>
                  <p>
                    Once effective utilization clears the{' '}
                    <strong>{formatPct(metrics.breakEvenUtilizationPct, 1)}</strong> break-even
                    threshold, 100% of incremental billing flows straight to Gross Profit and Net
                    EBIT because consultant salaries and fixed BU overhead are already fully paid.
                  </p>
                </div>

                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">
                    03. AI PMO Admin &amp; Bench Compression
                  </div>
                  <p>
                    Automating project staffing, proposal turnaround, and roll-off matching reduces
                    frictional bench gaps between engagements. A +2.0% utilization improvement
                    unlocks <strong>+{formatEUR(metrics.incrementalTwoPctGrossProfitImpact)}</strong>{' '}
                    in annual operating profit without adding headcount.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Companion Case Study Pack:</span>
              <a
                href="https://github.com/amircodes-hi/euroconsult-growth-pack"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#1B365D] hover:underline"
              >
                <span>github.com/amircodes-hi/euroconsult-growth-pack</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Fallback Modal if Clipboard Write is Blocked in Sandboxed Iframe */}
      {showMarkdownModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-[#1B365D]">
                Copy Executive Summary (Markdown)
              </h3>
              <button
                type="button"
                onClick={() => setShowMarkdownModal(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1 cursor-pointer"
              >
                Close
              </button>
            </div>
            <textarea
              readOnly
              value={markdownSummary}
              onFocus={(e) => e.target.select()}
              className="w-full h-72 p-3 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Concise Boardroom Footer with Companion Case Study Link */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-bold text-[#1B365D]">EuroConsult</span>
            <span aria-hidden="true">·</span>
            <span>Business Unit P&amp;L, Day-Rate &amp; Consultant Utilization Simulator</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/amircodes-hi/euroconsult-growth-pack"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#1B365D] hover:underline"
            >
              <span>Companion Case Study Repository (euroconsult-growth-pack)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
