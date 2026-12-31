import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { AppShell } from './components/layout/AppShell';
import { ToastStack } from './components/common/ToastStack';
import { PageLoadingSkeleton } from './components/common/Skeleton';
import { ErrorBoundary } from './components/common/ErrorState';
import { UserRole } from './types';
import { getDashboardPathForRole } from './utils/format';

// Auth
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Developer
import { DeveloperDashboard } from './pages/developer/DeveloperDashboard';
import { SnippetsPage } from './pages/developer/SnippetsPage';
import { SnippetDetailPage } from './pages/developer/SnippetDetailPage';
import { SnippetEditorPage } from './pages/developer/SnippetEditorPage';
import { QuestionsPage } from './pages/developer/QuestionsPage';
import { QuestionDetailPage } from './pages/developer/QuestionDetailPage';
import { AskQuestionPage } from './pages/developer/AskQuestionPage';
import { ExplorePage } from './pages/developer/ExplorePage';
import { BookmarksPage } from './pages/developer/BookmarksPage';
import { DiscussionsPage } from './pages/developer/DiscussionsPage';
import { NotificationsPage } from './pages/developer/NotificationsPage';

// Team Leader
import { LeaderDashboard } from './pages/leader/LeaderDashboard';
import { TeamMembersPage } from './pages/leader/TeamMembersPage';
import { TeamContributionsPage } from './pages/leader/TeamContributionsPage';
import { LeaderAnalyticsPage } from './pages/leader/LeaderAnalyticsPage';
import { ContentReviewPage } from './pages/leader/ContentReviewPage';

// Admin
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { SnippetManagementPage } from './pages/admin/SnippetManagementPage';
import { QuestionManagementPage } from './pages/admin/QuestionManagementPage';
import { CategoriesPage } from './pages/admin/CategoriesPage';

// Profile & Settings
import { ProfilePage } from './pages/profile/ProfilePage';
import { SettingsPage } from './pages/settings/SettingsPage';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

function AuthLoadingScreen() {
  return <PageLoadingSkeleton label="Restoring session..." />;
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, currentUser, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getDashboardPathForRole(currentUser.role)} replace />;
  }

  return <AppShell>{children}</AppShell>;
}

function RoleHomeRedirect() {
  const { isAuthenticated, currentUser, authReady } = useAuth();
  if (!authReady) {
    return <AuthLoadingScreen />;
  }
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getDashboardPathForRole(currentUser.role)} replace />;
}

function LoginRoute({ defaultRole }: { defaultRole?: UserRole }) {
  const { isAuthenticated, currentUser, authReady } = useAuth();
  if (!authReady) {
    return <AuthLoadingScreen />;
  }
  if (isAuthenticated && currentUser) {
    return <Navigate to={getDashboardPathForRole(currentUser.role)} replace />;
  }
  return <LoginPage initialRole={defaultRole} />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Role-specific login entry routes (single shared LoginPage component) */}
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/login/admin" element={<LoginRoute defaultRole="ADMIN" />} />
      <Route path="/login/leader" element={<LoginRoute defaultRole="TEAM_LEADER" />} />
      <Route path="/login/developer" element={<LoginRoute defaultRole="DEVELOPER" />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Developer Dashboard (strictly DEVELOPER) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['DEVELOPER']}>
            <DeveloperDashboard />
          </ProtectedRoute>
        }
      />

      {/* Shared authenticated knowledge modules */}
      <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
      <Route path="/snippets" element={<ProtectedRoute><SnippetsPage /></ProtectedRoute>} />
      <Route path="/snippets/new" element={<ProtectedRoute><SnippetEditorPage /></ProtectedRoute>} />
      <Route path="/snippets/:id" element={<ProtectedRoute><SnippetDetailPage /></ProtectedRoute>} />
      <Route path="/snippets/:id/edit" element={<ProtectedRoute><SnippetEditorPage /></ProtectedRoute>} />
      <Route path="/questions" element={<ProtectedRoute><QuestionsPage /></ProtectedRoute>} />
      <Route path="/questions/ask" element={<ProtectedRoute><AskQuestionPage /></ProtectedRoute>} />
      <Route path="/questions/:id" element={<ProtectedRoute><QuestionDetailPage /></ProtectedRoute>} />
      <Route path="/bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
      <Route path="/discussions" element={<ProtectedRoute><DiscussionsPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

      {/* Team Leader routes (strictly TEAM_LEADER) */}
      <Route
        path="/leader"
        element={
          <ProtectedRoute allowedRoles={['TEAM_LEADER']}>
            <LeaderDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leader/team"
        element={
          <ProtectedRoute allowedRoles={['TEAM_LEADER']}>
            <TeamMembersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leader/contributions"
        element={
          <ProtectedRoute allowedRoles={['TEAM_LEADER']}>
            <TeamContributionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leader/analytics"
        element={
          <ProtectedRoute allowedRoles={['TEAM_LEADER']}>
            <LeaderAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leader/review"
        element={
          <ProtectedRoute allowedRoles={['TEAM_LEADER']}>
            <ContentReviewPage title="Content Review" />
          </ProtectedRoute>
        }
      />

      {/* Admin routes (strictly ADMIN) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/snippets"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <SnippetManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/questions"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <QuestionManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/moderation"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <ContentReviewPage title="Content Moderation" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <ContentReviewPage title="Reports Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <CategoriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <LeaderAnalyticsPage />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<RoleHomeRedirect />} />
      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppDataProvider>
            <AppRoutes />
            <ToastStack />
          </AppDataProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
