import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Info,
  Quote,
  Sparkles,
} from 'lucide-react';
import type { AnalysisResult } from '../types/brief';
import type { ActiveHighlight } from './HighlightedRequestPanel';
import { PriorityBadge, StatusBadge } from './StatusBadge';

interface RequirementsPanelProps {
  analysis: AnalysisResult;
  activeHighlight: ActiveHighlight | null;
  onSelectHighlight: (highlight: ActiveHighlight) => void;
}

export const RequirementsPanel: React.FC<RequirementsPanelProps> = ({
  analysis,
  activeHighlight,
  onSelectHighlight,
}) => {
  return (
    <div className="space-y-8">
      {/* 1. CONFIRMED REQUIREMENTS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-semibold text-slate-900">
              1. Confirmed Requirements
            </h3>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            {analysis.confirmedRequirements.length}
          </span>
        </div>

        {analysis.confirmedRequirements.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-sm text-slate-500">
            No explicitly confirmed requirements were verified in the request.
          </div>
        ) : (
          <div className="space-y-3">
            {analysis.confirmedRequirements.map((req, idx) => {
              const isSelected =
                activeHighlight?.tone === 'confirmed' &&
                activeHighlight?.phrase === req.evidence &&
                activeHighlight?.label === req.title;

              return (
                <button
                  key={`${req.title}-${idx}`}
                  type="button"
                  onClick={() =>
                    onSelectHighlight({
                      phrase: req.evidence,
                      tone: 'confirmed',
                      label: req.title,
                    })
                  }
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-50/60 ring-2 ring-emerald-200'
                      : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/20'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        {req.category}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                        {req.title}
                      </h4>
                    </div>
                    <StatusBadge status="confirmed" />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{req.description}</p>
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs text-emerald-900">
                    <Quote className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-mono">“{req.evidence}”</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. UNCLEAR REQUIREMENTS */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-600" />
            <h3 className="text-base font-semibold text-slate-900">
              2. Unclear Requirements
            </h3>
          </div>
          <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            {analysis.unclearRequirements.length}
          </span>
        </div>

        {analysis.unclearRequirements.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-sm text-slate-500">
            No unclear or underspecified statements detected.
          </div>
        ) : (
          <div className="space-y-3">
            {analysis.unclearRequirements.map((req, idx) => {
              const isSelected =
                activeHighlight?.tone === 'unclear' &&
                activeHighlight?.phrase === req.evidence &&
                activeHighlight?.label === req.title;

              return (
                <button
                  key={`${req.title}-${idx}`}
                  type="button"
                  onClick={() =>
                    onSelectHighlight({
                      phrase: req.evidence,
                      tone: 'unclear',
                      label: req.title,
                    })
                  }
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-amber-400 bg-amber-50/60 ring-2 ring-amber-200'
                      : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/20'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">{req.title}</h4>
                    <StatusBadge status="unclear" />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{req.description}</p>

                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2 text-xs text-amber-900">
                    <Quote className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="font-mono">Original phrase: “{req.evidence}”</span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                      <span className="font-semibold text-slate-700 block">Why it is unclear</span>
                      <span className="text-slate-600 mt-0.5 block">{req.reason}</span>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                      <span className="font-semibold text-slate-700 block">
                        What needs clarification
                      </span>
                      <span className="text-slate-600 mt-0.5 block">
                        {req.clarificationNeeded}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. MISSING INFORMATION */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h3 className="text-base font-semibold text-slate-900">
              3. Missing Information
            </h3>
          </div>
          <span className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-semibold text-red-700">
            {analysis.missingInformation.length}
          </span>
        </div>
        <p className="mb-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5 shrink-0" />
          Only missing decisions relevant to this project type are flagged; non-applicable fields are omitted.
        </p>

        {analysis.missingInformation.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-sm text-slate-500">
            No critical missing project decisions flagged.
          </div>
        ) : (
          <div className="space-y-2.5">
            {analysis.missingInformation.map((item, idx) => (
              <div
                key={`${item.field}-${idx}`}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">{item.field}</h4>
                  <div className="flex items-center gap-1.5">
                    <PriorityBadge priority={item.priority} />
                    <StatusBadge status="missing" />
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{item.reason}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. VAGUE WORD DETECTION */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-orange-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Vague Word &amp; Ambiguity Detection
            </h3>
          </div>
          <span className="rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
            {analysis.vagueTerms.length}
          </span>
        </div>

        {analysis.vagueTerms.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-sm text-slate-500">
            No vague or subjective terms detected in the client&apos;s request.
          </div>
        ) : (
          <div className="space-y-3">
            {analysis.vagueTerms.map((item, idx) => {
              const isSelected =
                activeHighlight?.tone === 'vague' &&
                activeHighlight?.phrase === item.evidence &&
                activeHighlight?.label === item.term;

              return (
                <button
                  key={`${item.term}-${idx}`}
                  type="button"
                  onClick={() =>
                    onSelectHighlight({
                      phrase: item.evidence,
                      tone: 'vague',
                      label: item.term,
                    })
                  }
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-orange-400 bg-orange-50/60 ring-2 ring-orange-200'
                      : 'border-slate-200 bg-white hover:border-orange-300 hover:bg-orange-50/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Phrase: <span className="font-mono text-orange-800">“{item.evidence}”</span>
                    </span>
                    <StatusBadge status="vague" label={`Vague: ${item.term}`} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    <strong className="text-slate-800">Why ambiguous:</strong> {item.explanation}
                  </p>
                  <p className="mt-1.5 text-xs text-indigo-700 bg-indigo-50/70 border border-indigo-100 rounded-lg px-3 py-2">
                    <strong>Suggested question:</strong> {item.suggestion}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
