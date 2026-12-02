import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  BUInputs,
  PNLMetrics,
  SCENARIO_PRESETS,
  ScenarioPreset,
  formatEUR,
  formatNumber,
  formatPct,
} from '../lib/pnlEngine';

interface ControlsPanelProps {
  inputs: BUInputs;
  metrics: PNLMetrics;
  activePresetId: string | null;
  onChangeInputs: (updated: BUInputs) => void;
  onSelectPreset: (preset: ScenarioPreset) => void;
  onResetDefault: () => void;
}

interface ParameterRowProps {
  id: string;
  label: string;
  subtitle: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unitPrefix?: string;
  unitSuffix?: string;
  sliderClassName?: string;
  onChange: (val: number) => void;
}

const ParameterRow: React.FC<ParameterRowProps> = ({
  id,
  label,
  subtitle,
  value,
  min,
  max,
  step,
  unitPrefix = '',
  unitSuffix = '',
  sliderClassName = 'euro-slider',
  onChange,
}) => {
  const handleNumericInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') return;
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
    }
  };

  return (
    <div className="py-3.5 first:pt-0 last:pb-0 border-b last:border-b-0 border-slate-200/80">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <label htmlFor={id} className="text-xs font-semibold text-slate-800 block">
            {label}
          </label>
          <span className="text-[11px] text-slate-500 block mt-0.5">{subtitle}</span>
        </div>

        {/* Direct Numeric Input with prefix/suffix */}
        <div className="flex items-center bg-slate-50 border border-slate-300 rounded px-2 py-1 focus-within:border-[#1B365D] focus-within:bg-white transition-colors shrink-0">
          {unitPrefix && (
            <span className="text-xs font-mono-tabular text-slate-500 mr-1 select-none">
              {unitPrefix}
            </span>
          )}
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={handleNumericInputChange}
            className="w-20 text-right text-xs font-semibold font-mono-tabular text-slate-900 bg-transparent focus:outline-none"
          />
          {unitSuffix && (
            <span className="text-xs font-mono-tabular text-slate-500 ml-1 select-none">
              {unitSuffix}
            </span>
          )}
        </div>
      </div>

      {/* Synchronized Range Slider */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-mono-tabular text-slate-400 w-14 shrink-0">
          {unitPrefix}
          {formatNumber(min)}
          {unitSuffix}
        </span>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-full ${sliderClassName}`}
        />
        <span className="text-[11px] font-mono-tabular text-slate-400 w-16 text-right shrink-0">
          {unitPrefix}
          {formatNumber(max)}
          {unitSuffix}
        </span>
      </div>
    </div>
  );
};

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  inputs,
  metrics,
  activePresetId,
  onChangeInputs,
  onSelectPreset,
  onResetDefault,
}) => {
  const updateField = <K extends keyof BUInputs>(field: K, value: BUInputs[K]) => {
    onChangeInputs({
      ...inputs,
      [field]: value,
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
      <div>
        {/* Deep Navy Section Header */}
        <div className="bg-[#1B365D] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-wide">
              Business Unit Parameters &amp; Levers
            </h2>
            <p className="text-[11px] text-slate-200 mt-0.5">
              Drag sliders or enter exact figures to recalculate P&amp;L
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-100 bg-white/10 hover:bg-white/20 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Reset to Year 3 Target BU (45 FTE)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
        </div>

        {/* One-Click Corridor Case Study Preset Selector Bar */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">
              Corridor Case Study Presets
            </span>
            <span className="text-[11px] text-slate-500">
              {activePresetId ? 'Calibrated Preset' : 'Custom Parameter State'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {SCENARIO_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B365D] text-white font-semibold'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                  }`}
                >
                  <span className="truncate">{preset.name}</span>
                  <span
                    className={`font-mono-tabular text-[11px] shrink-0 ${
                      isSelected ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {preset.inputs.baseUtilizationPct}% · €{preset.inputs.dailyBillingRate}/d
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Core Deterministic BU Input Sliders + Numeric Inputs */}
        <div className="p-5">
          <ParameterRow
            id="input-fte"
            label="01. Active Consultants / FTE"
            subtitle="Salaried billable headcount in the business unit"
            value={inputs.fte}
            min={5}
            max={60}
            step={1}
            unitSuffix="FTE"
            onChange={(val) => updateField('fte', Math.round(val))}
          />

          <ParameterRow
            id="input-working-days"
            label="02. Working Capacity Days / Year"
            subtitle="Net annual available days per FTE (excl. holidays & leave)"
            value={inputs.workingDays}
            min={180}
            max={230}
            step={1}
            unitSuffix="d"
            onChange={(val) => updateField('workingDays', Math.round(val))}
          />

          <ParameterRow
            id="input-utilization"
            label="03. Base Utilization Rate %"
            subtitle="Share of capacity days billed directly to client engagements"
            value={inputs.baseUtilizationPct}
            min={60}
            max={95}
            step={0.5}
            unitSuffix="%"
            onChange={(val) => updateField('baseUtilizationPct', val)}
          />

          <ParameterRow
            id="input-billing-rate"
            label="04. Avg Client Daily Billing Rate"
            subtitle="Blended realized fee per billed consultant day"
            value={inputs.dailyBillingRate}
            min={450}
            max={1100}
            step={5}
            unitPrefix="€"
            onChange={(val) => updateField('dailyBillingRate', val)}
          />

          <ParameterRow
            id="input-loaded-cost"
            label="05. Avg Loaded Consultant Cost / Day"
            subtitle="Fully loaded salary, social charges & benefits per capacity day"
            value={inputs.loadedCostPerDay}
            min={250}
            max={600}
            step={5}
            unitPrefix="€"
            onChange={(val) => updateField('loadedCostPerDay', val)}
          />

          <ParameterRow
            id="input-fixed-overhead"
            label="06. Fixed BU Annual Overhead"
            subtitle="Practice leadership, Milan/Naples offices, travel & SG&A"
            value={inputs.fixedOverhead}
            min={150000}
            max={1200000}
            step={10000}
            unitPrefix="€"
            onChange={(val) => updateField('fixedOverhead', val)}
          />
        </div>
      </div>

      {/* Optional AI PMO Productivity Lever + Incremental +2% Sensitivity Box */}
      <div className="bg-slate-50 border-t border-slate-200 p-5 space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <label
                htmlFor="input-ai-lift"
                className="text-xs font-semibold text-emerald-900 block"
              >
                07. AI Admin &amp; Bench Reduction Lever
              </label>
              <span className="text-[11px] text-slate-600 block mt-0.5">
                Optional PMO staffing &amp; proposal automation (+0% to +5% utilization lift, 95% cap)
              </span>
            </div>
            <div className="flex items-center bg-white border border-emerald-700/40 rounded px-2 py-1 shrink-0">
              <span className="text-xs font-mono-tabular text-emerald-800 mr-0.5">+</span>
              <input
                id="input-ai-lift"
                type="number"
                min={0}
                max={5}
                step={0.5}
                value={inputs.aiProductivityLiftPct}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  if (!Number.isNaN(parsed)) {
                    updateField('aiProductivityLiftPct', Math.min(5, Math.max(0, parsed)));
                  }
                }}
                className="w-12 text-right text-xs font-semibold font-mono-tabular text-emerald-900 bg-transparent focus:outline-none"
              />
              <span className="text-xs font-mono-tabular text-emerald-800 ml-0.5">%</span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <span className="text-[11px] font-mono-tabular text-slate-500 w-10 shrink-0">+0.0%</span>
            <input
              type="range"
              aria-label="AI Admin & Bench Reduction Utilization Lift"
              min={0}
              max={5}
              step={0.5}
              value={inputs.aiProductivityLiftPct}
              onChange={(e) => updateField('aiProductivityLiftPct', Number(e.target.value))}
              className="w-full euro-slider euro-slider-emerald"
            />
            <span className="text-[11px] font-mono-tabular text-slate-500 w-10 text-right shrink-0">
              +5.0%
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs font-mono-tabular text-slate-700">
            <span>
              Effective Util: <strong>{formatPct(metrics.effectiveUtilizationPct, 1)}</strong>
              {metrics.isUtilizationCapped ? ' (Capped at 95.0%)' : ''}
            </span>
            <span className="text-emerald-700 font-semibold">
              +{formatEUR(metrics.aiLiftIncrementalEbit)} EBIT lift
            </span>
          </div>
        </div>

        {/* Deterministic +2% Utilization Gross Profit Impact Note */}
        <div className="pt-3.5 border-t border-slate-200/90 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-800">
              Incremental +2% Utilization Impact
            </div>
            <div className="text-[11px] text-slate-500">
              ({formatNumber(metrics.totalCapacityDays)} cap. days × 2%) × {formatEUR(inputs.dailyBillingRate)}/d
            </div>
          </div>
          <div className="text-right font-mono-tabular shrink-0">
            <div className="text-sm font-bold text-emerald-700">
              +{formatEUR(metrics.incrementalTwoPctGrossProfitImpact)}
            </div>
            <div className="text-[11px] text-slate-500">Pure Gross Profit &amp; EBIT</div>
          </div>
        </div>
      </div>
    </div>
  );
};
