<script setup lang="ts">
import { useI18n } from '../../i18n/use-i18n';

const MOCK_USERS = [
  { email: 'admin@stadtportal.de', role: 'admin' },
  { email: 'editor@stadtportal.de', role: 'editor' },
  { email: 'viewer@stadtportal.de', role: 'viewer' },
];

const { t } = useI18n();
</script>

<template>
  <div class="card">
    <h1>{{ t('nav.userManagement') }}</h1>
    <p>Identity and access management for municipal staff.</p>
    <ul style="list-style: none; padding: 0">
      <li
        v-for="u in MOCK_USERS"
        :key="u.email"
        style="padding: 0.5rem 0; border-bottom: 1px solid var(--border)"
      >
        {{ u.email }} — <strong>{{ u.role }}</strong>
      </li>
    </ul>
  </div>
</template>
