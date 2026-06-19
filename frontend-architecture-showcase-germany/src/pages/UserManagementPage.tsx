import { useI18n } from '../../i18n';

const MOCK_USERS = [
  { email: 'admin@stadtportal.de', role: 'admin' },
  { email: 'editor@stadtportal.de', role: 'editor' },
  { email: 'viewer@stadtportal.de', role: 'viewer' },
];

export function UserManagementPage() {
  const { t } = useI18n();

  return (
    <div className="card">
      <h1>{t('nav.userManagement')}</h1>
      <p>Identity and access management for municipal staff.</p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {MOCK_USERS.map((u) => (
          <li key={u.email} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
            {u.email} — <strong>{u.role}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
