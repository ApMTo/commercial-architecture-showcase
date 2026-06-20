<script setup lang="ts">
import { useI18n } from '../../i18n/use-i18n';
import { useConfig } from '../../config-engine/use-config';
import { useTenant } from '../../multi-tenant/use-tenant';
import { resolveAssetUrl } from '../../assets/asset-manifest';

const { t } = useI18n();
const { context } = useTenant();
const heroKey = useConfig<string>('assets.heroImage');
const maxUpload = useConfig<number>('platform.maxUploadMb');
</script>

<template>
  <div>
    <img
      class="hero-banner"
      :src="resolveAssetUrl(heroKey)"
      :alt="context.displayName"
    />
    <div class="card">
      <h1>{{ t('home.welcome') }}</h1>
      <p>{{ t('home.description') }}</p>
      <div class="meta-grid">
        <div class="meta-item">
          <strong>Tenant</strong>
          {{ context.displayName }}
        </div>
        <div class="meta-item">
          <strong>Timezone</strong>
          {{ context.timezone }}
        </div>
        <div class="meta-item">
          <strong>Max Upload</strong>
          {{ maxUpload }} MB
        </div>
      </div>
    </div>
  </div>
</template>
