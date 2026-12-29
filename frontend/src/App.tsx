import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './components/RequireAuth';
import { ToastProvider } from './components/Toast';
import { AuthProvider } from './hooks/useAuth';
import { ProjectsProvider } from './hooks/useProjects';
import { AppLayout } from './layouts/AppLayout';
import { AnalyzePage } from './pages/AnalyzePage';
import { BriefWorkspacePage } from './pages/BriefWorkspacePage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SavedProjectsPage } from './pages/SavedProjectsPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ProjectsProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage initialMode="login" />} />
              <Route path="/register" element={<LoginPage initialMode="register" />} />
              <Route
                element={
                  <RequireAuth>
                    <AppLayout />
                  </RequireAuth>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/analyze" element={<AnalyzePage />} />
                <Route path="/brief/:id" element={<BriefWorkspacePage />} />
                <Route path="/projects" element={<SavedProjectsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </ProjectsProvider>
    </AuthProvider>
  );
};

export default App;
