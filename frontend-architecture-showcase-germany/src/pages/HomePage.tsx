import { useI18n } from '../../i18n';
import { useConfig } from '../../config-engine/use-config';
import { useTenant } from '../../multi-tenant/tenant-context';
import { resolveAssetUrl } from '../../assets/asset-manifest';

export function HomePage() {
  const { t } = useI18n();
  const { context } = useTenant();
  const heroKey = useConfig<string>('assets.heroImage');
  const maxUpload = useConfig<number>('platform.maxUploadMb');

  return (
    <div>
      <img
        className="hero-banner"
        src={resolveAssetUrl(heroKey)}
        alt={context.displayName}
      />
      <div className="card">
        <h1>{t('home.welcome')}</h1>
        <p>{t('home.description')}</p>
        <div className="meta-grid">
          <div className="meta-item">
            <strong>Tenant</strong>
            {context.displayName}
          </div>
          <div className="meta-item">
            <strong>Timezone</strong>
            {context.timezone}
          </div>
          <div className="meta-item">
            <strong>Max Upload</strong>
            {maxUpload} MB
          </div>
        </div>
      </div>
    </div>
  );
}
