import { Can } from '../../rbac-ui';
import { useI18n } from '../../i18n';

const MOCK_DATASETS = [
  { id: 'ds-001', name: 'Verkehrszählung Mitte', records: 128400 },
  { id: 'ds-002', name: 'Energieverbrauch Gebäude', records: 45200 },
  { id: 'ds-003', name: 'Luftqualität Sensoren', records: 891000 },
];

export function DataCatalogPage() {
  const { t } = useI18n();

  return (
    <div className="card">
      <h1>{t('nav.dataCatalog')}</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
            <th style={{ padding: '0.5rem' }}>Dataset</th>
            <th style={{ padding: '0.5rem' }}>Records</th>
            <th style={{ padding: '0.5rem' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_DATASETS.map((ds) => (
            <tr key={ds.id} style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '0.5rem' }}>{ds.name}</td>
              <td style={{ padding: '0.5rem' }}>{ds.records.toLocaleString('de-DE')}</td>
              <td style={{ padding: '0.5rem' }}>
                <Can permission="dataset:write">
                  <button type="button" className="btn">{t('actions.export')}</button>
                </Can>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
