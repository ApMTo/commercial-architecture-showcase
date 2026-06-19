import { Can } from '../../rbac-ui';
import { useI18n } from '../../i18n';

export function DigitalTwinPage() {
  const { t } = useI18n();

  return (
    <div className="card">
      <h1>{t('nav.digitalTwin')}</h1>
      <p>3D urban twin simulation environment with scenario modelling.</p>
      <Can permission="twin:simulate">
        <button type="button" className="btn btn--primary">
          Run Simulation
        </button>
      </Can>
      <Can permission="twin:simulate" fallback={
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          Simulation requires editor or admin role.
        </p>
      }>
        <div className="meta-grid" style={{ marginTop: '1rem' }}>
          <div className="meta-item"><strong>Active Scenarios</strong>3</div>
          <div className="meta-item"><strong>Mesh Resolution</strong>High</div>
        </div>
      </Can>
    </div>
  );
}
