<script setup lang="ts">
import { computed } from 'vue';
import type { UserRole } from '../feature-flags/feature-flag-registry';
import type { Permission } from './types';
import { useAuth } from './use-auth';

const props = defineProps<{
  permission?: Permission;
  permissions?: Permission[];
  role?: UserRole | UserRole[];
}>();

const { can, canAny, isRole, isAuthenticated } = useAuth();

const visible = computed(() => {
  if (props.role && !isRole(props.role)) return false;
  if (props.permission && !can(props.permission)) return false;
  if (props.permissions && !canAny(props.permissions)) return false;
  if ((props.permission || props.permissions || props.role) && !isAuthenticated.value) return false;
  return true;
});
</script>

<template>
  <slot v-if="visible" />
  <slot v-else name="fallback" />
</template>
