import React, { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { AnalysisResult, EditableBrief } from '../types/brief';
import {
  copyToClipboard,
  createInitialBrief,
  exportBriefToPdf,
  formatBriefAsMarkdown,
} from '../utils/briefHelpers';
import { useToast } from './Toast';

interface ProjectBriefPanelProps {
  brief: EditableBrief;
  analysis: AnalysisResult;
  onSaveBrief: (updated: EditableBrief) => void;
}

type ListSectionKey =
  | 'confirmedObjectives'
  | 'confirmedDeliverables'
  | 'confirmedFeatures'
  | 'constraints'
  | 'responsibilities'
  | 'acceptanceCriteria';

const LIST_SECTIONS: { key: ListSectionKey; label: string }[] = [
  { key: 'confirmedObjectives', label: 'Confirmed Objectives' },
  { key: 'confirmedDeliverables', label: 'Confirmed Deliverables' },
  { key: 'confirmedFeatures', label: 'Confirmed Features' },
  { key: 'constraints', label: 'Constraints' },
  { key: 'responsibilities', label: 'Responsibilities' },
  { key: 'acceptanceCriteria', label: 'Acceptance Criteria' },
];

export const ProjectBriefPanel: React.FC<ProjectBriefPanelProps> = ({
  brief,
  analysis,
  onSaveBrief,
}) => {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<EditableBrief>(brief);

  useEffect(() => {
    setDraft(brief);
  }, [brief]);

  const handleSave = () => {
    const cleaned: EditableBrief = {
      ...draft,
      projectTitle: draft.projectTitle.trim() || 'Untitled Project Brief',
      projectOverview: draft.projectOverview.trim() || 'To be confirmed',
      timeline: draft.timeline.trim() || 'To be confirmed',
      confirmedObjectives: draft.confirmedObjectives.map((s) => s.trim()).filter(Boolean),
      confirmedDeliverables: draft.confirmedDeliverables.map((s) => s.trim()).filter(Boolean),
      confirmedFeatures: draft.confirmedFeatures.map((s) => s.trim()).filter(Boolean),
      constraints: draft.constraints.map((s) => s.trim()).filter(Boolean),
      responsibilities: draft.responsibilities.map((s) => s.trim()).filter(Boolean),
      acceptanceCriteria: draft.acceptanceCriteria.map((s) => s.trim()).filter(Boolean),
    };
    onSaveBrief(cleaned);
    setDraft(cleaned);
    setIsEditing(false);
    showToast('Project brief saved to local storage.');
  };

  const handleReset = () => {
    const initial = createInitialBrief(analysis);
    setDraft(initial);
    onSaveBrief(initial);
    setIsEditing(false);
    showToast('Brief reset to original confirmed AI output.');
  };

  const handleCopy = async () => {
    const activeBrief = isEditing ? draft : brief;
    const ok = await copyToClipboard(formatBriefAsMarkdown(activeBrief));
    if (ok) {
      showToast('Project brief copied to clipboard.');
    } else {
      showToast('Unable to copy to clipboard.', 'error');
    }
  };

  const handleExportPdf = () => {
    const activeBrief = isEditing ? draft : brief;
    exportBriefToPdf(activeBrief);
    showToast('Project brief exported as PDF.');
  };

  const updateListItem = (key: ListSectionKey, index: number, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].map((item, idx) => (idx === index ? value : item)),
    }));
  };

  const addListItem = (key: ListSectionKey) => {
    setDraft((prev) => ({
      ...prev,
      [key]: [...prev[key], ''],
    }));
  };

  const removeListItem = (key: ListSectionKey, index: number) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));
  };

  const renderBadgeOrValue = (value: string) => {
    if (value.trim().toLowerCase() === 'to be confirmed') {
      return (
        <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
          To be confirmed
        </span>
      );
    }
    return <span>{value}</span>;
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="text-xs text-slate-500">
          Only confirmed client facts are included. Unresolved items are marked{' '}
          <span className="font-semibold text-amber-700">“To be confirmed”</span>.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(brief);
                  setIsEditing(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:border-red-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Document Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-6">
        {/* Title & Overview */}
        <div className="border-b border-slate-100 pb-5 space-y-3">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Project Title
            </label>
            {isEditing ? (
              <input
                type="text"
                value={draft.projectTitle}
                onChange={(e) => setDraft({ ...draft, projectTitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            ) : (
              <h2 className="mt-1 text-xl font-bold text-slate-900">{brief.projectTitle}</h2>
            )}
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Project Overview
            </label>
            {isEditing ? (
              <textarea
                rows={3}
                value={draft.projectOverview}
                onChange={(e) => setDraft({ ...draft, projectOverview: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {brief.projectOverview}
              </p>
            )}
          </div>
        </div>

        {/* List Sections */}
        <div className="grid gap-6 md:grid-cols-2">
          {LIST_SECTIONS.map((section) => {
            const items = isEditing ? draft[section.key] : brief[section.key];
            return (
              <div
                key={section.key}
                className="rounded-lg border border-slate-100 bg-slate-50/50 p-4"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    {section.label}
                  </h3>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => addListItem(section.key)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => updateListItem(section.key, idx, e.target.value)}
                          placeholder="Enter item..."
                          className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeListItem(section.key, idx)}
                          className="rounded p-1 text-slate-400 hover:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    {items.length === 0 && (
                      <p className="text-xs text-slate-400 italic">
                        Empty — click Add or leave blank for “To be confirmed”.
                      </p>
                    )}
                  </div>
                ) : (
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {(items.length > 0 ? items : ['To be confirmed']).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                        {renderBadgeOrValue(item)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Timeline */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Timeline
          </h3>
          {isEditing ? (
            <input
              type="text"
              value={draft.timeline}
              onChange={(e) => setDraft({ ...draft, timeline: e.target.value })}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          ) : (
            <div className="mt-2 text-sm text-slate-700">{renderBadgeOrValue(brief.timeline)}</div>
          )}
        </div>
      </div>
    </div>
  );
};
