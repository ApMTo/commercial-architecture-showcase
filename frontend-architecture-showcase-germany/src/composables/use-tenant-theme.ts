import { watch } from 'vue';
import { useResolvedConfig } from '../../config-engine/use-config';
import { tenantId } from '../../multi-tenant/tenant-state';

export function useTenantTheme() {
  const config = useResolvedConfig();

  watch(
    [tenantId, () => config.value.styles],
    () => {
      const styles = config.value.styles as Record<string, string> | undefined;
      if (!styles) return;
      const root = document.documentElement;
      Object.entries(styles).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    },
    { immediate: true },
  );
}
