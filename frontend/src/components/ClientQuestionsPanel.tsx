import React, { useState } from 'react';
import { Check, Copy, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { EditableQuestion, PriorityLevel } from '../types/brief';
import { copyToClipboard, generateId } from '../utils/briefHelpers';
import { PriorityBadge } from './StatusBadge';
import { useToast } from './Toast';

interface ClientQuestionsPanelProps {
  questions: EditableQuestion[];
  projectTitle: string;
  onChange: (updated: EditableQuestion[]) => void;
}

const PRIORITY_GROUPS: { key: PriorityLevel; title: string; subtitle: string }[] = [
  {
    key: 'high',
    title: 'High Priority',
    subtitle: 'Blocking scope, architecture, timeline, or budget decisions.',
  },
  {
    key: 'medium',
    title: 'Medium Priority',
    subtitle: 'Clarifications needed before design or milestone sign-off.',
  },
  {
    key: 'low',
    title: 'Low Priority',
    subtitle: 'Helpful details that refine polish and edge cases.',
  },
];

export const ClientQuestionsPanel: React.FC<ClientQuestionsPanelProps> = ({
  questions,
  projectTitle,
  onChange,
}) => {
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState<PriorityLevel>('medium');
  const [newQuestion, setNewQuestion] = useState('');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('high');

  const handleCopyOne = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) showToast('Question copied to clipboard.');
    else showToast('Failed to copy question.', 'error');
  };

  const handleCopyAll = async () => {
    if (questions.length === 0) return;

    const lines: string[] = [
      `Hi, thanks for sharing your request for "${projectTitle}".`,
      'Before we finalize the scope and timeline, could you please clarify the following?',
      '',
    ];

    let counter = 1;
    PRIORITY_GROUPS.forEach((group) => {
      const groupItems = questions.filter((q) => q.priority === group.key);
      if (groupItems.length > 0) {
        lines.push(`${group.title}:`);
        groupItems.forEach((q) => {
          lines.push(`${counter}. ${q.question}`);
          counter++;
        });
        lines.push('');
      }
    });

    const ok = await copyToClipboard(lines.join('\n').trim());
    if (ok) showToast('All client questions copied to clipboard.');
    else showToast('Failed to copy questions.', 'error');
  };

  const startEdit = (q: EditableQuestion) => {
    setEditingId(q.id);
    setEditText(q.question);
    setEditPriority(q.priority);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onChange(
      questions.map((q) =>
        q.id === id ? { ...q, question: editText.trim(), priority: editPriority } : q
      )
    );
    setEditingId(null);
    showToast('Question updated.');
  };

  const removeQuestion = (id: string) => {
    onChange(questions.filter((q) => q.id !== id));
    showToast('Question removed.');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    onChange([
      ...questions,
      {
        id: generateId(),
        question: newQuestion.trim(),
        priority: newPriority,
      },
    ]);
    setNewQuestion('');
    showToast('Clarification question added.');
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Client Clarification Questions ({questions.length})
          </h3>
          <p className="text-xs text-slate-500">
            Generated from actual unclear and missing requirements—ready to copy and send.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyAll}
          disabled={questions.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy All Questions
        </button>
      </div>

      {/* Priority Groups */}
      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
          No clarification questions currently listed. Add one below if needed.
        </div>
      ) : (
        <div className="space-y-6">
          {PRIORITY_GROUPS.map((group) => {
            const groupItems = questions.filter((q) => q.priority === group.key);
            if (groupItems.length === 0) return null;

            return (
              <section key={group.key} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{group.title}</h4>
                    <p className="text-xs text-slate-500">{group.subtitle}</p>
                  </div>
                  <PriorityBadge priority={group.key} />
                </div>

                <div className="space-y-2">
                  {groupItems.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                    >
                      {editingId === q.id ? (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <select
                              value={editPriority}
                              onChange={(e) =>
                                setEditPriority(e.target.value as PriorityLevel)
                              }
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700"
                            >
                              <option value="high">High Priority</option>
                              <option value="medium">Medium Priority</option>
                              <option value="low">Low Priority</option>
                            </select>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => saveEdit(q.id)}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600"
                              >
                                <X className="h-3.5 w-3.5" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm text-slate-800 leading-relaxed">{q.question}</p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyOne(q.question)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              title="Copy question"
                              aria-label="Copy question"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(q)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                              title="Edit question"
                              aria-label="Edit question"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeQuestion(q.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Remove question"
                              aria-label="Remove question"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Add Question Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Add Custom Client Question
        </h4>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Write a short, clear question for your client..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <button
            type="submit"
            disabled={!newQuestion.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </form>
    </div>
  );
};
