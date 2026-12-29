import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearProjectsFromStorage,
  loadSavedProjects,
  loadSettings,
  saveProjectsToStorage,
  saveSettingsToStorage,
} from '../services/storage';
import type { AnalysisResult, AppSettings, AppTheme, SavedProject } from '../types/brief';
import {
  createInitialBrief,
  createInitialChecklist,
  createInitialQuestions,
  generateId,
} from '../utils/briefHelpers';
import { useAuth } from './useAuth';

interface ProjectsContextValue {
  projects: SavedProject[];
  settings: AppSettings;
  createProjectFromAnalysis: (originalRequest: string, analysis: AnalysisResult) => SavedProject;
  updateProject: (id: string, updater: (prev: SavedProject) => SavedProject) => void;
  deleteProject: (id: string) => void;
  clearAllProjects: () => void;
  getProjectById: (id: string) => SavedProject | undefined;
  setTheme: (theme: AppTheme) => void;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [projects, setProjects] = useState<SavedProject[]>(() => loadSavedProjects(userId));
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // Reload user-scoped projects whenever the signed-in user changes
  useEffect(() => {
    setProjects(loadSavedProjects(userId));
  }, [userId]);

  useEffect(() => {
    saveProjectsToStorage(projects, userId);
  }, [projects, userId]);

  useEffect(() => {
    saveSettingsToStorage(settings);
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings]);

  const createProjectFromAnalysis = useCallback(
    (originalRequest: string, analysis: AnalysisResult): SavedProject => {
      const now = new Date().toISOString();
      const project: SavedProject = {
        id: generateId(),
        createdAt: now,
        updatedAt: now,
        originalRequest,
        analysis,
        brief: createInitialBrief(analysis),
        checklist: createInitialChecklist(analysis),
        questions: createInitialQuestions(analysis),
      };
      setProjects((prev) => [project, ...prev]);
      return project;
    },
    []
  );

  const updateProject = useCallback(
    (id: string, updater: (prev: SavedProject) => SavedProject) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const updated = updater(p);
          return {
            ...updated,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    []
  );

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearAllProjects = useCallback(() => {
    setProjects([]);
    clearProjectsFromStorage(userId);
  }, [userId]);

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
        settings,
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
