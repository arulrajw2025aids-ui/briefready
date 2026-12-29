import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FilePlus2,
  FolderOpen,
  Search,
  Trash2,
} from 'lucide-react';
import { useToast } from '../components/Toast';
import { useProjects } from '../hooks/useProjects';

type SortOption = 'latest' | 'oldest' | 'title';

export const SavedProjectsPage: React.FC = () => {
  const { projects, deleteProject } = useProjects();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? projects.filter(
          (p) =>
            p.brief.projectTitle.toLowerCase().includes(q) ||
            p.brief.projectOverview.toLowerCase().includes(q) ||
            p.originalRequest.toLowerCase().includes(q)
        )
      : projects;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return a.brief.projectTitle.localeCompare(b.brief.projectTitle);
    });
  }, [projects, searchQuery, sortBy]);

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteProject(id);
      setConfirmDeleteId(null);
      showToast(`Deleted "${title}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete brief.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Saved Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Open, edit, or delete analyzed client briefs saved to your MongoDB Atlas workspace.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <FilePlus2 className="h-4 w-4" />
          New Analysis
        </Link>
      </div>

      {/* Search & Sort Controls */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search briefs by project name or keyword..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort saved projects"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="latest">Sort: Latest Analysis</option>
          <option value="oldest">Sort: Oldest First</option>
          <option value="title">Sort: Project Name (A–Z)</option>
        </select>
      </div>

      {/* Projects List */}
      <div className="mt-6">
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              No saved briefs yet
            </h2>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              Run your first client request analysis and it will automatically be saved here for
              editing and export.
            </p>
            <Link
              to="/analyze"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <FilePlus2 className="h-4 w-4" />
              Analyze a Project Request
            </Link>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            No saved briefs match “{searchQuery}”.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredAndSorted.map((project) => {
              const completed = project.checklist.filter((c) => c.completed).length;
              const total = project.checklist.length;
              return (
                <div
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/brief/${project.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {project.brief.projectTitle}
                      </Link>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {new Date(project.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {project.brief.projectOverview}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
                      <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5">
                        {project.analysis.confirmedRequirements.length} Confirmed
                      </span>
                      <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5">
                        {project.analysis.unclearRequirements.length} Unclear
                      </span>
                      <span className="rounded-full bg-red-50 text-red-700 border border-red-200 px-2 py-0.5">
                        {project.analysis.missingInformation.length} Missing
                      </span>
                      {total > 0 && (
                        <span className="rounded-full bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5">
                          Checklist {completed}/{total}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    {confirmDeleteId === project.id ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-red-700 font-medium">Delete permanently?</span>
                        <button
                          type="button"
                          onClick={() => handleDelete(project.id, project.brief.projectTitle)}
                          className="rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}

                    <Link
                      to={`/brief/${project.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Open &amp; Edit
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
