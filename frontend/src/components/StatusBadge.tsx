import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import type { PriorityLevel } from '../types/brief';

export const StatusBadge: React.FC<{
  status: 'confirmed' | 'unclear' | 'missing' | 'vague';
  label?: string;
}> = ({ status, label }) => {
  const styles = {
    confirmed: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
      defaultLabel: 'Confirmed',
    },
    unclear: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: <HelpCircle className="h-3.5 w-3.5 text-amber-600" />,
      defaultLabel: 'Unclear',
    },
    missing: {
      cls: 'bg-red-50 text-red-700 border-red-200',
      icon: <AlertCircle className="h-3.5 w-3.5 text-red-600" />,
      defaultLabel: 'Missing',
    },
    vague: {
      cls: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: <Sparkles className="h-3.5 w-3.5 text-orange-600" />,
      defaultLabel: 'Ambiguous',
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles.cls}`}
    >
      {styles.icon}
      {label || styles.defaultLabel}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
  const config: Record<PriorityLevel, { cls: string; label: string }> = {
    high: {
      cls: 'bg-red-50 text-red-700 border-red-200',
      label: 'High Priority',
    },
    medium: {
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
      label: 'Medium Priority',
    },
    low: {
      cls: 'bg-slate-100 text-slate-700 border-slate-200',
      label: 'Low Priority',
    },
  };

  const { cls, label } = config[priority] || config.medium;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${cls}`}
    >
      {label}
    </span>
  );
};
