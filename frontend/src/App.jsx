import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './features/auth/pages/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage';
import VerifyEmail from './features/auth/pages/VerifyEmail';
import ForgotPasswordPage from './features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from './features/auth/pages/ResetPasswordPage';
import OAuth2Callback from './features/auth/pages/OAuth2Callback';

import DashboardPage from './features/endpoints/pages/DashboardPage';
import EndpointDetailsPage from './features/monitoring/pages/EndpointDetailsPage';
import MonitoringPage from './features/monitoring/pages/MonitoringPage';

import ProfilePage from './features/user/pages/ProfilePage';
import SettingsPage from './features/user/pages/SettingsPage';

import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './features/auth/components/ProtectedRoute';
import EndpointsPage from './features/endpoints/pages/EndpointsPage';

function App() {

  return (
    <Routes>

      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/oauth2/callback" element={<OAuth2Callback />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/endpoints" element={<EndpointsPage />} />
          <Route path="/monitoring" element={<MonitoringPage />} />
          <Route path="/dashboard/endpoints/:id" element={<EndpointDetailsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="*" element={<h1>404 - Page introuvable</h1>} />

    </Routes>
  );
}

export default App;