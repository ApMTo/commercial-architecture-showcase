import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { UserRole } from '../../feature-flags/feature-flag-registry';
import { useAuth } from '../../rbac-ui';
import { useI18n } from '../../i18n';

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState<UserRole>('viewer');

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';

  const handleLogin = async () => {
    await login(role);
    navigate(from, { replace: true });
  };

  return (
    <div style={{ maxWidth: 420, margin: '4rem auto', padding: '0 1rem' }}>
      <div className="card">
        <h1>{t('auth.login')}</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Simulated Keycloak SSO — select a demo role.
        </p>
        <label style={{ display: 'block', marginTop: '1rem' }}>
          {t('auth.role')}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            style={{ display: 'block', width: '100%', marginTop: '0.5rem', padding: '0.5rem' }}
          >
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <button
          type="button"
          className="btn btn--primary"
          style={{ marginTop: '1rem', width: '100%' }}
          onClick={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? '…' : t('auth.login')}
        </button>
      </div>
    </div>
  );
}
