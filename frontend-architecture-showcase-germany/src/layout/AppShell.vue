<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useTenant } from '../../multi-tenant/use-tenant';
import { TENANT_REGISTRY } from '../../multi-tenant/tenant-registry';
import type { TenantId } from '../../multi-tenant/types';
import { useI18n } from '../../i18n/use-i18n';
import { useFeatureFlags } from '../../feature-flags/use-feature-flags';
import { useAuth } from '../../rbac-ui/use-auth';
import { useConfig } from '../../config-engine/use-config';
import { resolveAssetUrl } from '../../assets/asset-manifest';
import type { SupportedLocale } from '../../i18n/types';

const { tenantId, context, setTenantId } = useTenant();
const { t, locale, setLocale } = useI18n();
const { availableModules } = useFeatureFlags();
const { user, isAuthenticated, logout } = useAuth();
const platformName = useConfig<string>('platform.name');
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="app-header__brand">
        <img :src="resolveAssetUrl(context.branding.logoAssetKey)" :alt="platformName" />
        <span>{{ platformName }}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 1rem">
        <div class="tenant-switcher">
          <select
            :value="tenantId"
            aria-label="Tenant"
            @change="setTenantId(($event.target as HTMLSelectElement).value as TenantId)"
          >
            <option
              v-for="id in (Object.keys(TENANT_REGISTRY) as TenantId[])"
              :key="id"
              :value="id"
            >
              {{ TENANT_REGISTRY[id].displayName }}
            </option>
          </select>
        </div>
        <select
          :value="locale"
          aria-label="Language"
          style="padding: 0.375rem; border-radius: 8px"
          @change="setLocale(($event.target as HTMLSelectElement).value as SupportedLocale)"
        >
          <option value="de">DE</option>
          <option value="en">EN</option>
        </select>
        <template v-if="isAuthenticated">
          <span style="font-size: 0.875rem">
            {{ user?.displayName }} ({{ user?.role }})
          </span>
          <button type="button" class="btn" @click="logout">
            {{ t('auth.logout') }}
          </button>
        </template>
        <RouterLink v-else to="/login" class="btn btn--primary">
          {{ t('auth.login') }}
        </RouterLink>
      </div>
    </header>
    <div class="app-body">
      <aside class="app-sidebar">
        <nav>
          <RouterLink
            v-for="module in availableModules"
            :key="module.id"
            :to="module.path === '/' ? '/' : module.path.replace(/^\//, '')"
            :end="module.path === '/'"
          >
            {{ t(module.labelKey) }}
          </RouterLink>
        </nav>
      </aside>
      <main class="app-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
