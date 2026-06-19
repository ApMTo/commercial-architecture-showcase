import { NavLink, Outlet } from 'react-router-dom';
import { useTenant } from '../../multi-tenant/tenant-context';
import { TENANT_REGISTRY } from '../../multi-tenant/tenant-registry';
import type { TenantId } from '../../multi-tenant/types';
import { useI18n } from '../../i18n';
import { useFeatureFlags } from '../../feature-flags';
import { useAuth } from '../../rbac-ui';
import { useConfig } from '../../config-engine/use-config';
import { resolveAssetUrl } from '../../assets/asset-manifest';

export function AppShell() {
  const { tenantId, context, setTenantId } = useTenant();
  const { t, locale, setLocale } = useI18n();
  const { availableModules } = useFeatureFlags();
  const { user, isAuthenticated, logout } = useAuth();
  const platformName = useConfig<string>('platform.name');
  const logoKey = context.branding.logoAssetKey;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <img src={resolveAssetUrl(logoKey)} alt={platformName} />
          <span>{platformName}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="tenant-switcher">
            <select
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value as TenantId)}
              aria-label="Tenant"
            >
              {(Object.keys(TENANT_REGISTRY) as TenantId[]).map((id) => (
                <option key={id} value={id}>
                  {TENANT_REGISTRY[id].displayName}
                </option>
              ))}
            </select>
          </div>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as 'de' | 'en')}
            aria-label="Language"
            style={{ padding: '0.375rem', borderRadius: '8px' }}
          >
            <option value="de">DE</option>
            <option value="en">EN</option>
          </select>
          {isAuthenticated ? (
            <>
              <span style={{ fontSize: '0.875rem' }}>
                {user?.displayName} ({user?.role})
              </span>
              <button type="button" className="btn" onClick={logout}>
                {t('auth.logout')}
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn btn--primary">
              {t('auth.login')}
            </NavLink>
          )}
        </div>
      </header>
      <div className="app-body">
        <aside className="app-sidebar">
          <nav>
            {availableModules.map((module) => (
              <NavLink
                key={module.id}
                to={module.path === '/' ? '/' : module.path.replace(/^\//, '')}
                end={module.path === '/'}
              >
                {t(module.labelKey)}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
