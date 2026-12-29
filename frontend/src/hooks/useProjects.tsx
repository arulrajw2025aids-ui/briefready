import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearProjectsApi,
  createProjectApi,
  deleteProjectApi,
  fetchProjectsApi,
  updateProjectApi,
} from '../services/api';
import {
  loadSettings,
  saveSettingsToStorage,
} from '../services/storage';
import type { AnalysisResult, AppSettings, AppTheme, SavedProject } from '../types/brief';
import {
  createInitialBrief,
  createInitialChecklist,
  createInitialQuestions,
} from '../utils/briefHelpers';
import { useAuth } from './useAuth';

interface ProjectsContextValue {
  projects: SavedProject[];
  isLoadingProjects: boolean;
  projectsError: string | null;
  settings: AppSettings;
  refreshProjects: () => Promise<void>;
  createProjectFromAnalysis: (
    originalRequest: string,
    analysis: AnalysisResult
  ) => Promise<SavedProject>;
  updateProject: (id: string, updater: (prev: SavedProject) => SavedProject) => void;
  deleteProject: (id: string) => Promise<void>;
  clearAllProjects: () => Promise<void>;
  getProjectById: (id: string) => SavedProject | undefined;
  setTheme: (theme: AppTheme) => void;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const refreshProjects = useCallback(async () => {
    if (!isAuthenticated) {
      setProjects([]);
      setProjectsError(null);
      return;
    }

    setIsLoadingProjects(true);
    setProjectsError(null);
    try {
      const list = await fetchProjectsApi();
      setProjects(list);
    } catch (err) {
      setProjectsError(
        err instanceof Error ? err.message : 'Unable to load saved projects from database.'
      );
    } finally {
      setIsLoadingProjects(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects, user?.id]);

  useEffect(() => {
    saveSettingsToStorage(settings);
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  const createProjectFromAnalysis = useCallback(
    async (originalRequest: string, analysis: AnalysisResult): Promise<SavedProject> => {
      const created = await createProjectApi({
        originalRequest,
        analysis,
        brief: createInitialBrief(analysis),
        checklist: createInitialChecklist(analysis),
        questions: createInitialQuestions(analysis),
      });
      setProjects((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateProject = useCallback(
    (id: string, updater: (prev: SavedProject) => SavedProject) => {
      let updatedSnapshot: SavedProject | null = null;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const updated = updater(p);
          updatedSnapshot = {
            ...updated,
            updatedAt: new Date().toISOString(),
          };
          return updatedSnapshot;
        })
      );

      if (updatedSnapshot) {
        const payload = updatedSnapshot as SavedProject;
        void updateProjectApi(id, {
          brief: payload.brief,
          checklist: payload.checklist,
          questions: payload.questions,
        }).catch((err) => {
          console.error('Failed to sync project update to MongoDB Atlas:', err);
        });
      }
    },
    []
  );

  const deleteProject = useCallback(async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await deleteProjectApi(id);
  }, []);

  const clearAllProjects = useCallback(async () => {
    setProjects([]);
    await clearProjectsApi();
  }, []);

  const getProjectById = useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects]
  );

  const setTheme = useCallback((theme: AppTheme) => {
    setSettings({ theme });
  }, []);

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        isLoadingProjects,
        projectsError,
        settings,
        refreshProjects,
        createProjectFromAnalysis,
        updateProject,
        deleteProject,
        clearAllProjects,
        getProjectById,
        setTheme,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export function useProjects(): ProjectsContextValue {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjects must be used inside ProjectsProvider');
  }
  return ctx;
}
