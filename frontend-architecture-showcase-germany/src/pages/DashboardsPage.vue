<script setup lang="ts">
import Can from '../../rbac-ui/Can.vue';
import { useI18n } from '../../i18n/use-i18n';

const { t } = useI18n();
</script>

<template>
  <div class="card">
    <h1>{{ t('nav.dashboards') }}</h1>
    <p>Operational dashboards with tenant-scoped KPI widgets.</p>
    <Can permission="dashboard:edit">
      <template #fallback>
        <p>Read-only dashboard access.</p>
      </template>
      <button type="button" class="btn btn--primary">
        {{ t('actions.save') }} Layout
      </button>
    </Can>
  </div>
</template>
