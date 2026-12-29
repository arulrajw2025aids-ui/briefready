import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Eraser,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { analyzeProjectRequestApi, ApiError } from '../services/api';
import { SAMPLE_CLIENT_REQUEST } from '../utils/sampleData';

const MAX_CHARS = 15000;
const MIN_CHARS = 15;

export const AnalyzePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createProjectFromAnalysis } = useProjects();

  const [requestText, setRequestText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('example') === '1') {
      setRequestText(SAMPLE_CLIENT_REQUEST);
      setErrorMsg(null);
    }
  }, [searchParams]);

  const charCount = requestText.length;
  const trimmedLength = requestText.trim().length;

  const handleLoadExample = () => {
    setRequestText(SAMPLE_CLIENT_REQUEST);
    setErrorMsg(null);
  };

  const handleClear = () => {
    setRequestText('');
    setErrorMsg(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (trimmedLength === 0) {
      setErrorMsg('Please paste a client project request before starting the analysis.');
      return;
    }
    if (trimmedLength < MIN_CHARS) {
      setErrorMsg(
        `Please enter at least ${MIN_CHARS} characters so the AI has enough context to analyze.`
      );
      return;
    }
    if (charCount > MAX_CHARS) {
      setErrorMsg(`Request text exceeds the ${MAX_CHARS.toLocaleString()} character limit.`);
      return;
    }

    setIsLoading(true);
    try {
      const result = await analyzeProjectRequestApi(requestText.trim());
      const saved = await createProjectFromAnalysis(requestText.trim(), result);
      navigate(`/brief/${saved.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('An unexpected error occurred while analyzing the project request.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Paste Your Client&apos;s Project Request
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Paste an email, Slack message, or discovery note. BriefReady will extract confirmed
          requirements with verbatim evidence, flag vague terms, and identify missing information.
        </p>
      </div>

      <form
        onSubmit={handleAnalyze}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <label
            htmlFor="client-request-input"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Client Request Input
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadExample}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Example Request
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading || charCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="client-request-input"
          rows={11}
          value={requestText}
          onChange={(e) => {
            setRequestText(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          disabled={isLoading}
          maxLength={MAX_CHARS + 500}
          placeholder="Paste the project description received from your client..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 transition-colors"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Original wording is preserved; no unverified AI assumptions are marked as confirmed.
            </span>
          </div>
          <span
            className={`font-mono ${
              charCount > MAX_CHARS ? 'text-red-600 font-semibold' : 'text-slate-500'
            }`}
          >
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Analysis could not be completed</p>
              <p className="mt-0.5 text-xs text-red-700">{errorMsg}</p>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">
            Minimum {MIN_CHARS} characters required for structured analysis.
          </span>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Request with Gemini...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Analyze Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
