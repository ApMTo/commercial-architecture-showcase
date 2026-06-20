<script setup lang="ts">
import Can from '../../rbac-ui/Can.vue';
import { useI18n } from '../../i18n/use-i18n';

const { t } = useI18n();
</script>

<template>
  <div class="card">
    <h1>{{ t('nav.digitalTwin') }}</h1>
    <p>3D urban twin simulation environment with scenario modelling.</p>
    <Can permission="twin:simulate">
      <button type="button" class="btn btn--primary">
        Run Simulation
      </button>
    </Can>
    <Can permission="twin:simulate">
      <template #fallback>
        <p style="margin-top: 1rem; color: var(--text-secondary)">
          Simulation requires editor or admin role.
        </p>
      </template>
      <div class="meta-grid" style="margin-top: 1rem">
        <div class="meta-item"><strong>Active Scenarios</strong>3</div>
        <div class="meta-item"><strong>Mesh Resolution</strong>High</div>
      </div>
    </Can>
  </div>
</template>
