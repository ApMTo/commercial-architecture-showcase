import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';

export function UnauthorizedPage() {
  const { t } = useI18n();

  return (
    <div style={{ maxWidth: 480, margin: '4rem auto', padding: '0 1rem' }}>
      <div className="alert">
        <h1>{t('errors.forbidden')}</h1>
        <p>{t('errors.loginRequired')}</p>
        <Link to="/login" className="btn btn--primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
          {t('auth.login')}
        </Link>
      </div>
    </div>
  );
}
