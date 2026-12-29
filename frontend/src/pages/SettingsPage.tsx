import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Info,
  LogOut,
  Palette,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/Toast';
import { useAuth } from '../hooks/useAuth';
import { useProjects } from '../hooks/useProjects';
import { fetchApiHealth } from '../services/api';
import type { ApiHealthStatus, AppTheme } from '../types/brief';

const THEMES: { id: AppTheme; label: string; desc: string; swatch: string }[] = [
  {
    id: 'clean-light',
    label: 'Clean Light (Default)',
    desc: 'Crisp white cards on subtle slate canvas.',
    swatch: 'bg-slate-50 border-slate-300',
  },
  {
    id: 'warm-paper',
    label: 'Warm Paper',
    desc: 'Soft editorial neutral surface for long reading.',
    swatch: 'bg-[#faf9f6] border-amber-200',
  },
  {
    id: 'cool-slate',
    label: 'Cool Slate',
    desc: 'Slightly deeper slate backdrop for higher contrast.',
    swatch: 'bg-slate-200 border-slate-400',
  },
];

export const SettingsPage: React.FC = () => {
  const { projects, settings, setTheme, clearAllProjects } = useProjects();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [health, setHealth] = useState<ApiHealthStatus | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  const checkHealth = useCallback(async () => {
    setLoadingHealth(true);
    setHealthError(null);
    try {
      const data = await fetchApiHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(
        err instanceof Error ? err.message : 'Unable to reach backend API.'
      );
    } finally {
      setLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const handleClearHistory = async () => {
    try {
      await clearAllProjects();
      setConfirmClear(false);
      showToast('Project history cleared from MongoDB Atlas.');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to clear project history.',
        'error'
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your account, appearance, backend AI status, and browser storage.
        </p>
      </div>

      {/* Account & Session */}
      {user && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{user.name}</h2>
                <p className="text-sm text-slate-600">{user.email}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                showToast('Signed out of BriefReady.');
                navigate('/login');
              }}
              className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </section>
      )}

      {/* Application Theme */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Application Theme</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map((t) => {
            const active = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTheme(t.id);
                  showToast(`Theme switched to ${t.label}.`);
                }}
                className={`text-left rounded-xl border p-4 transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`h-5 w-5 rounded-full border ${t.swatch}`} />
                  {active && (
                    <span className="text-[11px] font-semibold text-indigo-600">Active</span>
                  )}
                </div>
                <div className="mt-3 text-sm font-semibold text-slate-900">{t.label}</div>
                <div className="mt-1 text-xs text-slate-500">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* AI Provider & API Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              AI Provider &amp; API Configuration Status
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void checkHealth()}
            disabled={loadingHealth}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingHealth ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loadingHealth ? (
          <p className="text-sm text-slate-500">Checking backend API status...</p>
        ) : healthError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Backend Unreachable</p>
              <p className="text-xs text-red-700 mt-0.5">{healthError}</p>
            </div>
          </div>
        ) : health ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
              <span className="text-xs text-slate-500 block">AI Provider</span>
              <span className="mt-1 font-semibold text-slate-900 block">
                {health.provider} ({health.model})
              </span>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
              <span className="text-xs text-slate-500 block">Gemini API Key</span>
              {health.aiConfigured ? (
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Configured
                </span>
              ) : (
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-amber-700">
                  <ShieldAlert className="h-4 w-4" />
                  Missing Key
                </span>
              )}
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
              <span className="text-xs text-slate-500 block">
                {health.database?.provider || 'MongoDB Atlas'}
              </span>
              {health.database?.connected ? (
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Connected
                </span>
              ) : health.database?.configured ? (
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-amber-700">
                  <ShieldAlert className="h-4 w-4" />
                  Configured (Disconnected)
                </span>
              ) : (
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold text-amber-700">
                  <ShieldAlert className="h-4 w-4" />
                  Missing MONGODB_URI
                </span>
              )}
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
              <span className="text-xs text-slate-500 block">Rate Limit Policy</span>
              <span className="mt-1 font-semibold text-slate-900 block">
                {health.rateLimit
                  ? `${health.rateLimit.maxRequests} req / ${Math.round(
                      health.rateLimit.windowMs / 60000
                    )} min`
                  : 'Active'}
              </span>
            </div>
          </div>
        ) : null}

        <p className="mt-3 text-xs text-slate-500">
          Security notice: The Gemini API key is stored exclusively in backend environment
          variables (`backend/.env`) and is never sent to or stored in the browser.
        </p>
      </section>

      {/* Project History */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center gap-2 mb-2">
          <Trash2 className="h-4 w-4 text-red-600" />
          <h2 className="text-base font-semibold text-slate-900">Clear Project History</h2>
        </div>
        <p className="text-sm text-slate-600">
          Currently storing <strong>{projects.length}</strong> analyzed project brief(s) in your
          MongoDB Atlas workspace.
        </p>

        <div className="mt-4">
          {confirmClear ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-red-700">
                This will permanently remove all saved briefs for your account.
              </span>
              <button
                type="button"
                onClick={handleClearHistory}
                className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Yes, Clear All History
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={projects.length === 0}
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Project History
            </button>
          )}
        </div>
      </section>

      {/* About BriefReady */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center gap-2 mb-3">
          <Info className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">About BriefReady</h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          BriefReady is an AI-powered project brief review platform designed to help freelancers,
          software developers, startups, and product teams turn ambiguous client requests into
          verified, structured project briefs before development begins.
        </p>
        <div className="mt-4 rounded-lg bg-slate-50 border border-slate-100 p-4 text-xs text-slate-600 space-y-1.5">
          <p>
            <strong>AI Model &amp; SDK:</strong> Google Gemini Flash via the official{' '}
            <code className="font-mono">@google/genai</code> SDK with structured JSON schema output
            and server-side verbatim evidence verification.
          </p>
          <p>
            <strong>Frontend Stack:</strong> React 19, Vite, TypeScript, Tailwind CSS, Lucide React,
            Framer Motion, and jsPDF for client-side PDF export.
          </p>
          <p>
            <strong>Backend Stack:</strong> Node.js, Express, TypeScript, Zod validation, Helmet,
            and express-rate-limit.
          </p>
        </div>
      </section>
    </div>
  );
};
