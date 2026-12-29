import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  FileText,
  FolderOpen,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useProjects } from '../hooks/useProjects';

export const DashboardPage: React.FC = () => {
  const { projects } = useProjects();
  const { user } = useAuth();
  const firstName = user?.name.split(' ')[0];

  // Compute all dashboard metrics strictly from real saved briefs in localStorage
  const totalBriefs = projects.length;
  const totalConfirmed = projects.reduce(
    (sum, p) => sum + p.analysis.confirmedRequirements.length,
    0
  );
  const totalUnclear = projects.reduce(
    (sum, p) => sum + p.analysis.unclearRequirements.length,
    0
  );
  const totalMissing = projects.reduce(
    (sum, p) => sum + p.analysis.missingInformation.length,
    0
  );

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const stats = [
    {
      label: 'Total Briefs Analyzed',
      value: totalBriefs,
      icon: FileText,
      tone: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Confirmed Requirements',
      value: totalConfirmed,
      icon: CheckCircle2,
      tone: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Unclear Requirements',
      value: totalUnclear,
      icon: HelpCircle,
      tone: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      label: 'Missing Information',
      value: totalMissing,
      icon: AlertCircle,
      tone: 'text-red-600 bg-red-50 border-red-100',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {firstName ? `Welcome back, ${firstName}` : 'Welcome back to BriefReady'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review client project requests, track scope clarity, and manage editable briefs.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors"
        >
          <FilePlus2 className="h-4 w-4" />
          New Analysis
        </Link>
      </div>

      {/* Real-Data KPI Cards */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                <span className={`rounded-lg border p-2 ${stat.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Project Briefs + Quick Actions */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Project Briefs</h2>
            {projects.length > 0 && (
              <Link
                to="/projects"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all ({projects.length})
              </Link>
            )}
          </div>

          {recentProjects.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <FolderOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                No project briefs analyzed yet
              </h3>
              <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                Paste a client project request to extract confirmed requirements, spot vague wording,
                and generate a ready-to-edit project brief.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Analyze a Request
                </Link>
                <Link
                  to="/analyze?example=1"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Try Example Request
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentProjects.map((project) => {
                const completedCount = project.checklist.filter((c) => c.completed).length;
                const totalChecklist = project.checklist.length;
                return (
                  <Link
                    key={project.id}
                    to={`/brief/${project.id}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {project.brief.projectTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                        {project.brief.projectOverview}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                        <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 border border-emerald-200">
                          {project.analysis.confirmedRequirements.length} Confirmed
                        </span>
                        <span className="rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 border border-amber-200">
                          {project.analysis.unclearRequirements.length} Unclear
                        </span>
                        <span className="rounded-full bg-red-50 text-red-700 px-2 py-0.5 border border-red-200">
                          {project.analysis.missingInformation.length} Missing
                        </span>
                        {totalChecklist > 0 && (
                          <span className="text-slate-500">
                            • Checklist {completedCount}/{totalChecklist}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs text-slate-400">
                      <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Access Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
            <div className="mt-3 space-y-2.5">
              <Link
                to="/analyze"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span>Paste new client request</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/analyze?example=1"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span>Load e-commerce sample</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/projects"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span>Browse saved projects</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Scoping Principle
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              BriefReady never promotes AI assumptions into confirmed requirements. Every fact in
              your brief traces back to exact words in the client’s message.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
