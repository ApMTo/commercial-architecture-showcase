import { useEffect } from 'react';
import { useAuth, useDatasets } from './hooks';

export function App() {
  const { user, error, loading, signIn } = useAuth();
  const { datasets, total, load } = useDatasets(user?.organizationId ?? null);

  useEffect(() => {
    if (user?.organizationId) {
      load();
    }
  }, [user, load]);

  if (!user) {
    return (
      <div className="login-panel">
        <h1>DataVault SaaS</h1>
        <p>Enterprise dataset management platform</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const email = (form.elements.namedItem('email') as HTMLInputElement).value;
            const password = (form.elements.namedItem('password') as HTMLInputElement).value;
            await signIn(email, password);
          }}
        >
          <input name="email" type="email" defaultValue="admin@acme.uk" required />
          <input name="password" type="password" defaultValue="Password123!" required />
          <button type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
        <p className="hint">Demo: admin@acme.uk / Password123!</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header>
        <h1>DataVault SaaS</h1>
        <span>{user.email} · {user.role}</span>
      </header>
      <section>
        <h2>Datasets ({total})</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Records</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map((ds) => (
              <tr key={ds.id}>
                <td>{ds.name}</td>
                <td>{ds.slug}</td>
                <td>{ds.recordCount.toLocaleString('en-GB')}</td>
                <td><span className={`badge badge--${ds.status.toLowerCase()}`}>{ds.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
