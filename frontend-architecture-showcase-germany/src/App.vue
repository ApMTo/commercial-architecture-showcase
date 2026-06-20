<script setup lang="ts">
import { onMounted } from 'vue';
import { authUser } from '../rbac-ui/auth-state';
import type { AuthUser } from '../rbac-ui/types';
import { useTenantTheme } from './composables/use-tenant-theme';

onMounted(() => {
  const raw = sessionStorage.getItem('stadtportal_session');
  if (!raw) return;
  try {
    authUser.value = JSON.parse(raw) as AuthUser;
  } catch {
    sessionStorage.removeItem('stadtportal_session');
  }
});

useTenantTheme();
</script>

<template>
  <RouterView />
</template>
