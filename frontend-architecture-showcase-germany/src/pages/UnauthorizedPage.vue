<script setup lang="ts">
import { useI18n } from '../../i18n/use-i18n';

const { t } = useI18n();
</script>

<template>
  <div style="max-width: 480px; margin: 4rem auto; padding: 0 1rem">
    <div class="alert">
      <h1>{{ t('errors.forbidden') }}</h1>
      <p>{{ t('errors.loginRequired') }}</p>
      <RouterLink to="/login" class="btn btn--primary" style="margin-top: 1rem; display: inline-block">
        {{ t('auth.login') }}
      </RouterLink>
    </div>
  </div>
</template>
