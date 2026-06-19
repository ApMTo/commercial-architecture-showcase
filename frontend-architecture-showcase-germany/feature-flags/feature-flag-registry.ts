import type { TenantId } from '../multi-tenant/types';

export type AppModule =
  | 'home'
  | 'dashboards'
  | 'dataCatalog'
  | 'digitalTwin'
  | 'userManagement';

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface ModuleDefinition {
  id: AppModule;
  labelKey: string;
  path: string;
  availability: boolean;
  order: number;
  requiresLogin: boolean;
  allowedRoles: UserRole[];
}

export interface FeatureFlagState {
  modules: Record<AppModule, ModuleDefinition>;
}

const BASE_MODULE_DEFINITIONS: Record<AppModule, Omit<ModuleDefinition, 'availability' | 'order'>> = {
  home: {
    id: 'home',
    labelKey: 'nav.home',
    path: '/',
    requiresLogin: false,
    allowedRoles: ['admin', 'editor', 'viewer'],
  },
  dashboards: {
    id: 'dashboards',
    labelKey: 'nav.dashboards',
    path: '/dashboards',
    requiresLogin: true,
    allowedRoles: ['admin', 'editor', 'viewer'],
  },
  dataCatalog: {
    id: 'dataCatalog',
    labelKey: 'nav.dataCatalog',
    path: '/data-catalog',
    requiresLogin: true,
    allowedRoles: ['admin', 'editor', 'viewer'],
  },
  digitalTwin: {
    id: 'digitalTwin',
    labelKey: 'nav.digitalTwin',
    path: '/digital-twin',
    requiresLogin: true,
    allowedRoles: ['admin', 'editor'],
  },
  userManagement: {
    id: 'userManagement',
    labelKey: 'nav.userManagement',
    path: '/users',
    requiresLogin: true,
    allowedRoles: ['admin'],
  },
};

const TENANT_FEATURE_FLAGS: Record<TenantId, Partial<Record<AppModule, Partial<ModuleDefinition>>>> = {
  default: {},
  berlin: {
    digitalTwin: {
      availability: true,
      order: 3,
      requiresLogin: true,
      allowedRoles: ['admin', 'editor'],
    },
    dataCatalog: { order: 4 },
  },
  munich: {
    digitalTwin: {
      availability: true,
      order: 2,
      allowedRoles: ['admin'],
    },
    dashboards: { order: 1 },
  },
  hamburg: {
    userManagement: {
      availability: false,
      order: 99,
    },
    dataCatalog: {
      availability: true,
      order: 2,
      allowedRoles: ['admin', 'editor'],
    },
  },
};

const DEFAULT_MODULE_ORDER: Record<AppModule, number> = {
  home: 1,
  dashboards: 2,
  dataCatalog: 3,
  digitalTwin: 4,
  userManagement: 5,
};

const DEFAULT_AVAILABILITY: Record<AppModule, boolean> = {
  home: true,
  dashboards: true,
  dataCatalog: true,
  digitalTwin: false,
  userManagement: true,
};

export function resolveFeatureFlags(tenant: TenantId): FeatureFlagState {
  const overrides = TENANT_FEATURE_FLAGS[tenant] ?? {};
  const modules = {} as Record<AppModule, ModuleDefinition>;

  (Object.keys(BASE_MODULE_DEFINITIONS) as AppModule[]).forEach((moduleId) => {
    const base = BASE_MODULE_DEFINITIONS[moduleId];
    const tenantOverride = overrides[moduleId] ?? {};

    modules[moduleId] = {
      ...base,
      availability: tenantOverride.availability ?? DEFAULT_AVAILABILITY[moduleId],
      order: tenantOverride.order ?? DEFAULT_MODULE_ORDER[moduleId],
      requiresLogin: tenantOverride.requiresLogin ?? base.requiresLogin,
      allowedRoles: tenantOverride.allowedRoles ?? base.allowedRoles,
    };
  });

  return { modules };
}

export function getAvailableModules(
  tenant: TenantId,
  role?: UserRole,
): ModuleDefinition[] {
  const { modules } = resolveFeatureFlags(tenant);

  return Object.values(modules)
    .filter((m) => m.availability)
    .filter((m) => !role || m.allowedRoles.includes(role))
    .sort((a, b) => a.order - b.order);
}

export function isModuleAccessible(
  tenant: TenantId,
  moduleId: AppModule,
  role: UserRole,
  isAuthenticated: boolean,
): boolean {
  const { modules } = resolveFeatureFlags(tenant);
  const module = modules[moduleId];

  if (!module?.availability) return false;
  if (module.requiresLogin && !isAuthenticated) return false;
  return module.allowedRoles.includes(role);
}
