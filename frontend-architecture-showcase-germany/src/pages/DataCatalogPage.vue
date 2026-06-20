<script setup lang="ts">
import Can from '../../rbac-ui/Can.vue';
import { useI18n } from '../../i18n/use-i18n';

const MOCK_DATASETS = [
  { id: 'ds-001', name: 'Verkehrszählung Mitte', records: 128400 },
  { id: 'ds-002', name: 'Energieverbrauch Gebäude', records: 45200 },
  { id: 'ds-003', name: 'Luftqualität Sensoren', records: 891000 },
];

const { t } = useI18n();
</script>

<template>
  <div class="card">
    <h1>{{ t('nav.dataCatalog') }}</h1>
    <table style="width: 100%; border-collapse: collapse; margin-top: 1rem">
      <thead>
        <tr style="text-align: left; border-bottom: 1px solid var(--border)">
          <th style="padding: 0.5rem">Dataset</th>
          <th style="padding: 0.5rem">Records</th>
          <th style="padding: 0.5rem">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="ds in MOCK_DATASETS"
          :key="ds.id"
          style="border-bottom: 1px solid var(--border)"
        >
          <td style="padding: 0.5rem">{{ ds.name }}</td>
          <td style="padding: 0.5rem">{{ ds.records.toLocaleString('de-DE') }}</td>
          <td style="padding: 0.5rem">
            <Can permission="dataset:write">
              <button type="button" class="btn">{{ t('actions.export') }}</button>
            </Can>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
