import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TenantProvider, useTenant } from '../multi-tenant/tenant-context';
import { I18nProvider } from '../i18n';
import { AuthProvider } from '../rbac-ui';
import { AppShell } from './layout/AppShell';
import { HomePage } from './pages/HomePage';
import { DashboardsPage } from './pages/DashboardsPage';
import { DataCatalogPage } from './pages/DataCatalogPage';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { LoginPage } from './pages/LoginPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { ProtectedRoute } from '../rbac-ui/guards';
import { useResolvedConfig } from '../config-engine/use-config';

function TenantThemeInjector() {
  const { tenantId } = useTenant();
  const config = useResolvedConfig();
  const styles = config.styles as Record<string, string> | undefined;

  useEffect(() => {
    if (!styles) return;
    const root = document.documentElement;
    Object.entries(styles).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [tenantId, styles]);

  return null;
}

function AuthenticatedApp() {
  const { tenantId } = useTenant();

  return (
    <AuthProvider tenantId={tenantId}>
      <I18nProvider>
        <TenantThemeInjector />
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={
                <ProtectedRoute module="home"><HomePage /></ProtectedRoute>
              } />
              <Route path="dashboards" element={
                <ProtectedRoute module="dashboards"><DashboardsPage /></ProtectedRoute>
              } />
              <Route path="data-catalog" element={
                <ProtectedRoute module="dataCatalog"><DataCatalogPage /></ProtectedRoute>
              } />
              <Route path="digital-twin" element={
                <ProtectedRoute module="digitalTwin"><DigitalTwinPage /></ProtectedRoute>
              } />
              <Route path="users" element={
                <ProtectedRoute module="userManagement"><UserManagementPage /></ProtectedRoute>
              } />
            </Route>
            <Route path="login" element={<LoginPage />} />
            <Route path="unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </I18nProvider>
    </AuthProvider>
  );
}

export function App() {
  return (
    <TenantProvider>
      <AuthenticatedApp />
    </TenantProvider>
  );
}
