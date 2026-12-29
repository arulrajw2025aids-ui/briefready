import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ChecklistItem } from '../types/brief';
import { generateId } from '../utils/briefHelpers';
import { useToast } from './Toast';

interface DeliverablesChecklistPanelProps {
  items: ChecklistItem[];
  onChange: (updated: ChecklistItem[]) => void;
}

export const DeliverablesChecklistPanel: React.FC<DeliverablesChecklistPanelProps> = ({
  items,
  onChange,
}) => {
  const { showToast } = useToast();
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const total = items.length;
  const completedCount = items.filter((item) => item.completed).length;
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  const toggleItem = (id: string) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    const added: ChecklistItem = {
      id: generateId(),
      title,
      description: newDesc.trim() || 'Custom confirmed deliverable.',
      completed: false,
      isCustom: true,
    };

    onChange([...items, added]);
    setNewTitle('');
    setNewDesc('');
    showToast('Deliverable added to checklist.');
  };

  const startEdit = (item: ChecklistItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDesc(item.description);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    onChange(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              title: editTitle.trim(),
              description: editDesc.trim(),
            }
          : item
      )
    );
    setEditingId(null);
    showToast('Deliverable updated.');
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
    showToast('Deliverable removed.');
  };

  return (
    <div className="space-y-5">
      {/* Progress Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Confirmed Deliverables Progress
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Generated strictly from confirmed deliverables. Unresolved items are excluded.
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-slate-900">{percentage}%</span>
            <span className="block text-[11px] text-slate-500">
              {completedCount} of {total} completed
            </span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
            No confirmed deliverables yet. Add a confirmed task below.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition-colors ${
                item.completed
                  ? 'border-emerald-200/80 bg-emerald-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              {editingId === item.id ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 focus:border-indigo-500 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveEdit(item.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleItem(item.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                            item.completed
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {item.completed ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                      {item.description && (
                        <p className="mt-1 text-xs text-slate-600">{item.description}</p>
                      )}
                    </div>
                  </label>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Edit deliverable"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove deliverable"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Deliverable Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Add Deliverable Task
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Deliverable title (e.g., Responsive Product Grid)"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!newTitle.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Task
        </button>
      </form>
    </div>
  );
};
