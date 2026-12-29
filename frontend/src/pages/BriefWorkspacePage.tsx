import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckSquare,
  FileText,
  HelpCircle,
  SearchCheck,
  Trash2,
} from 'lucide-react';
import {
  HighlightedRequestPanel,
  type ActiveHighlight,
} from '../components/HighlightedRequestPanel';
import { RequirementsPanel } from '../components/RequirementsPanel';
import { ProjectBriefPanel } from '../components/ProjectBriefPanel';
import { DeliverablesChecklistPanel } from '../components/DeliverablesChecklistPanel';
import { ClientQuestionsPanel } from '../components/ClientQuestionsPanel';
import { useToast } from '../components/Toast';
import { useProjects } from '../hooks/useProjects';

type WorkspaceTab = 'analysis' | 'brief' | 'checklist' | 'questions';

export const BriefWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProjectById, isLoadingProjects, updateProject, deleteProject } = useProjects();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('analysis');
  const [activeHighlight, setActiveHighlight] = useState<ActiveHighlight | null>(null);

  const project = id ? getProjectById(id) : undefined;

  if (isLoadingProjects && !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-500">
        Loading project brief from MongoDB Atlas...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Project Brief Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This brief may have been deleted or does not belong to your account.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/projects"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Saved Projects
          </Link>
          <Link
            to="/analyze"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Analyze New Request
          </Link>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteProject(project.id);
      showToast('Project brief deleted.');
      navigate('/projects');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete brief.', 'error');
    }
  };

  const completedCount = project.checklist.filter((c) => c.completed).length;

  const tabs: { id: WorkspaceTab; label: string; icon: React.ElementType; badge?: string }[] = [
    {
      id: 'analysis',
      label: 'Requirements & Gaps',
      icon: SearchCheck,
      badge: `${project.analysis.confirmedRequirements.length}/${project.analysis.unclearRequirements.length}/${project.analysis.missingInformation.length}`,
    },
    {
      id: 'brief',
      label: 'Project Brief',
      icon: FileText,
    },
    {
      id: 'checklist',
      label: 'Deliverables Checklist',
      icon: CheckSquare,
      badge: `${completedCount}/${project.checklist.length}`,
    },
    {
      id: 'questions',
      label: 'Client Questions',
      icon: HelpCircle,
      badge: String(project.questions.length),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="min-w-0">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Saved Projects
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
            {project.brief.projectTitle}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-medium text-emerald-700">
              {project.analysis.confirmedRequirements.length} Confirmed
            </span>
            <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-medium text-amber-700">
              {project.analysis.unclearRequirements.length} Unclear
            </span>
            <span className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 font-medium text-red-700">
              {project.analysis.missingInformation.length} Missing
            </span>
            <span className="rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 font-medium text-orange-700">
              {project.analysis.vagueTerms.length} Vague Terms
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Brief
        </button>
      </div>

      {/* Two-Column Desktop Layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT PANEL: Original Client Request */}
        <div className="lg:col-span-4 xl:col-span-4">
          <HighlightedRequestPanel
            originalRequest={project.originalRequest}
            activeHighlight={activeHighlight}
            onClearHighlight={() => setActiveHighlight(null)}
            analyzedAt={project.analysis.verificationMeta?.analyzedAt || project.createdAt}
            modelUsed={project.analysis.verificationMeta?.modelUsed}
            rejectedUnverifiedCount={
              project.analysis.verificationMeta?.rejectedUnverifiedCount
            }
          />
        </div>

        {/* RIGHT PANEL: Analysis, Brief, Checklist, Questions */}
        <div className="lg:col-span-8 xl:col-span-8 min-w-0">
          {/* Sub-navigation tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0F172A] text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? 'bg-slate-700 text-slate-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'analysis' && (
            <RequirementsPanel
              analysis={project.analysis}
              activeHighlight={activeHighlight}
              onSelectHighlight={(hl) => setActiveHighlight(hl)}
            />
          )}

          {activeTab === 'brief' && (
            <ProjectBriefPanel
              brief={project.brief}
              analysis={project.analysis}
              onSaveBrief={(updatedBrief) =>
                updateProject(project.id, (prev) => ({
                  ...prev,
                  brief: updatedBrief,
                }))
              }
            />
          )}

          {activeTab === 'checklist' && (
            <DeliverablesChecklistPanel
              items={project.checklist}
              onChange={(updatedChecklist) =>
                updateProject(project.id, (prev) => ({
                  ...prev,
                  checklist: updatedChecklist,
                }))
              }
            />
          )}

          {activeTab === 'questions' && (
            <ClientQuestionsPanel
              questions={project.questions}
              projectTitle={project.brief.projectTitle}
              onChange={(updatedQuestions) =>
                updateProject(project.id, (prev) => ({
                  ...prev,
                  questions: updatedQuestions,
                }))
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
