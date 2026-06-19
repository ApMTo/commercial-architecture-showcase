import { Can } from '../../rbac-ui';
import { useI18n } from '../../i18n';

export function DashboardsPage() {
  const { t } = useI18n();

  return (
    <div className="card">
      <h1>{t('nav.dashboards')}</h1>
      <p>Operational dashboards with tenant-scoped KPI widgets.</p>
      <Can permission="dashboard:edit" fallback={<p>Read-only dashboard access.</p>}>
        <button type="button" className="btn btn--primary">
          {t('actions.save')} Layout
        </button>
      </Can>
    </div>
  );
}
