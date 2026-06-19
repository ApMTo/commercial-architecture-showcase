import type { TenantId } from '../multi-tenant/types';

export const GLOBAL_CONFIG: Record<string, unknown> = {
  platform: {
    name: 'Stadtportal',
    supportEmail: 'support@stadtportal.de',
    maxUploadMb: 50,
    sessionTimeoutMinutes: 30,
  },
  ui: {
    density: 'comfortable',
    showBreadcrumbs: true,
    dateFormat: 'DD.MM.YYYY',
    sidebarCollapsed: false,
  },
  modules: {
    home: { enabled: true, order: 1 },
    dashboards: { enabled: true, order: 2 },
    dataCatalog: { enabled: true, order: 3 },
    digitalTwin: { enabled: false, order: 4 },
    userManagement: { enabled: true, order: 5 },
  },
  analytics: {
    provider: 'matomo',
    anonymizeIp: true,
  },
};

export const TENANT_CONFIG_OVERRIDES: Record<TenantId, Record<string, unknown>> = {
  default: {},
  berlin: {
    platform: {
      name: 'Berlin Smart City Portal',
      maxUploadMb: 100,
    },
    ui: {
      density: 'compact',
      showBreadcrumbs: true,
    },
    modules: {
      digitalTwin: { enabled: true, order: 3 },
      dataCatalog: { enabled: true, order: 4 },
    },
    analytics: {
      provider: 'piwik-pro',
      siteId: 'berlin-001',
    },
  },
  munich: {
    platform: {
      name: 'München Digital Hub',
    },
    ui: {
      sidebarCollapsed: true,
    },
    modules: {
      digitalTwin: { enabled: true, order: 2 },
      dashboards: { enabled: true, order: 1 },
    },
  },
  hamburg: {
    platform: {
      name: 'Hamburg Connect',
      sessionTimeoutMinutes: 45,
    },
    modules: {
      userManagement: { enabled: false, order: 99 },
      dataCatalog: { enabled: true, order: 2 },
    },
  },
};

export const ASSET_CONFIG_OVERRIDES: Record<TenantId, Record<string, unknown>> = {
  default: {
    styles: {
      '--brand-primary': '#1a365d',
      '--brand-secondary': '#2b6cb0',
    },
    assets: {
      heroImage: 'global/hero-default.jpg',
      emptyStateIllustration: 'global/empty-state.svg',
    },
  },
  berlin: {
    styles: {
      '--brand-primary': '#b91c1c',
      '--brand-secondary': '#dc2626',
      '--header-height': '72px',
    },
    assets: {
      heroImage: 'berlin/hero-brandenburg.jpg',
      emptyStateIllustration: 'berlin/empty-bear.svg',
    },
  },
  munich: {
    styles: {
      '--brand-primary': '#1e40af',
      '--brand-secondary': '#3b82f6',
    },
    assets: {
      heroImage: 'munich/hero-marienplatz.jpg',
    },
  },
  hamburg: {
    styles: {
      '--brand-primary': '#065f46',
      '--brand-secondary': '#059669',
    },
    assets: {
      heroImage: 'hamburg/hero-harbour.jpg',
    },
  },
};
