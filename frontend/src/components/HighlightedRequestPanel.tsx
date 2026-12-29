import React, { useEffect, useRef } from 'react';
import { FileText, Highlighter, ShieldCheck, X } from 'lucide-react';

export interface ActiveHighlight {
  phrase: string;
  tone: 'confirmed' | 'unclear' | 'vague';
  label: string;
}

interface HighlightedRequestPanelProps {
  originalRequest: string;
  activeHighlight: ActiveHighlight | null;
  onClearHighlight: () => void;
  analyzedAt?: string;
  modelUsed?: string;
  rejectedUnverifiedCount?: number;
}

const TONE_CLASSES: Record<ActiveHighlight['tone'], string> = {
  confirmed: 'bg-emerald-200/80 text-emerald-950 ring-2 ring-emerald-400 rounded px-1 py-0.5 font-medium',
  unclear: 'bg-amber-200/80 text-amber-950 ring-2 ring-amber-400 rounded px-1 py-0.5 font-medium',
  vague: 'bg-orange-200/80 text-orange-950 ring-2 ring-orange-400 rounded px-1 py-0.5 font-medium',
};

export const HighlightedRequestPanel: React.FC<HighlightedRequestPanelProps> = ({
  originalRequest,
  activeHighlight,
  onClearHighlight,
  analyzedAt,
  modelUsed,
  rejectedUnverifiedCount,
}) => {
  const markRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeHighlight && markRef.current) {
      markRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeHighlight]);

  const renderHighlightedText = () => {
    if (!activeHighlight?.phrase) {
      return originalRequest;
    }

    const phrase = activeHighlight.phrase;
    const lowerReq = originalRequest.toLowerCase();
    const lowerPhrase = phrase.toLowerCase();
    const idx = lowerReq.indexOf(lowerPhrase);

    if (idx === -1) {
      return originalRequest;
    }

    const before = originalRequest.slice(0, idx);
    const match = originalRequest.slice(idx, idx + phrase.length);
    const after = originalRequest.slice(idx + phrase.length);

    return (
      <>
        {before}
        <mark ref={markRef} className={TONE_CLASSES[activeHighlight.tone]}>
          {match}
        </mark>
        {after}
      </>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs flex flex-col lg:sticky lg:top-6">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Original Client Request</h2>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Verbatim Preserved
        </span>
      </div>

      {activeHighlight && (
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <Highlighter className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
            <span className="text-slate-600 truncate">
              Highlighting: <strong className="text-slate-900">{activeHighlight.label}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      )}

      <div className="p-5 max-h-[55vh] lg:max-h-[calc(100vh-16rem)] overflow-y-auto">
        <p className="text-sm leading-7 text-slate-800 whitespace-pre-wrap break-words">
          {renderHighlightedText()}
        </p>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[11px] text-slate-500 space-y-1 rounded-b-xl">
        <div className="flex items-center gap-1.5 text-slate-600 font-medium">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Click any requirement or vague phrase on the right to highlight its source text.</span>
        </div>
        {(modelUsed || analyzedAt) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
            {modelUsed && <span>Model: {modelUsed}</span>}
            {analyzedAt && <span>Analyzed: {new Date(analyzedAt).toLocaleString()}</span>}
            {typeof rejectedUnverifiedCount === 'number' && rejectedUnverifiedCount > 0 && (
              <span>• {rejectedUnverifiedCount} ungrounded AI item(s) filtered</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
