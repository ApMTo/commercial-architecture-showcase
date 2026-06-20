<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { UserRole } from '../../feature-flags/feature-flag-registry';
import { useAuth } from '../../rbac-ui/use-auth';
import { useI18n } from '../../i18n/use-i18n';

const { login, isLoading } = useAuth();
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const role = ref<UserRole>('viewer');

const handleLogin = async () => {
  await login(role.value);
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/';
  router.replace(redirect);
};
</script>

<template>
  <div style="max-width: 420px; margin: 4rem auto; padding: 0 1rem">
    <div class="card">
      <h1>{{ t('auth.login') }}</h1>
      <p style="color: var(--text-secondary)">
        Simulated Keycloak SSO — select a demo role.
      </p>
      <label style="display: block; margin-top: 1rem">
        {{ t('auth.role') }}
        <select
          v-model="role"
          style="display: block; width: 100%; margin-top: 0.5rem; padding: 0.5rem"
        >
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
      </label>
      <button
        type="button"
        class="btn btn--primary"
        style="margin-top: 1rem; width: 100%"
        :disabled="isLoading"
        @click="handleLogin"
      >
        {{ isLoading ? '…' : t('auth.login') }}
      </button>
    </div>
  </div>
</template>
