import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { isModuleAccessible, type AppModule } from '../../feature-flags/feature-flag-registry';
import { tenantId } from '../../multi-tenant/tenant-state';
import { authUser, isAuthenticated } from '../../rbac-ui/auth-state';

declare module 'vue-router' {
  interface RouteMeta {
    module?: AppModule;
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('../layout/AppShell.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/HomePage.vue'),
        meta: { module: 'home' },
      },
      {
        path: 'dashboards',
        name: 'dashboards',
        component: () => import('../pages/DashboardsPage.vue'),
        meta: { module: 'dashboards' },
      },
      {
        path: 'data-catalog',
        name: 'data-catalog',
        component: () => import('../pages/DataCatalogPage.vue'),
        meta: { module: 'dataCatalog' },
      },
      {
        path: 'digital-twin',
        name: 'digital-twin',
        component: () => import('../pages/DigitalTwinPage.vue'),
        meta: { module: 'digitalTwin' },
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('../pages/UserManagementPage.vue'),
        meta: { module: 'userManagement' },
      },
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../pages/LoginPage.vue'),
  },
  {
    path: '/unauthorized',
    name: 'unauthorized',
    component: () => import('../pages/UnauthorizedPage.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const module = to.meta.module;
  if (!module) return true;

  const role = authUser.value?.role ?? 'viewer';
  const accessible = isModuleAccessible(tenantId.value, module, role, isAuthenticated.value);

  if (!accessible) {
    const withAuth = isModuleAccessible(tenantId.value, module, role, true);
    if (!withAuth && !isAuthenticated.value) {
      return { path: '/login', query: { redirect: to.fullPath } };
    }
    return { path: '/unauthorized' };
  }

  return true;
});
