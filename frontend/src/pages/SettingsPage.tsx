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
    </div>
  );
};
