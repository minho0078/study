import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { setupRoleGuard } from './guards'
// import { setupGuards } from './guards'

// 개발 서버에서만 여는 화면. 운영 빌드에는 주소와 코드가 모두 빠짐
const sampleRoutes: RouteRecordRaw[] = import.meta.env.DEV
  ? [
      {
        path: '/pub',
        name: 'pub',
        component: () => import('@/views/sample/PubPage.vue'),
      },
      {
        path: '/test',
        name: 'test',
        component: () => import('@/views/sample/TestPage.vue'),
        meta: { public: true },
      },
    ]
  : []

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('@/views/error/ForbiddenPage.vue'),
      meta: { public: true },
    },
    {
      // 상단 GNB 레이아웃을 쓰는 화면 (GNB 메뉴는 GnbLayout.vue에서 정의)
      path: '/',
      component: () => import('@/layouts/GnbLayout.vue'),
      children: [
        {
          path: '',
          name: 'main',
          component: () => import('@/views/MainPage.vue'),
        },
        {
          // 검색어는 ?q=, 트리에서 선택한 항목은 ?node= 로 전달
          path: 'search',
          name: 'search',
          component: () => import('@/views/SearchPage.vue'),
          meta: { sidebar: true },
        },
        {
          path: 'data/permission-request',
          name: 'permission-request',
          component: () => import('@/views/PermissionRequestPage.vue'),
          meta: { roles: ['USER'] },
        },
        {
          path: 'data/my-permissions',
          name: 'my-permissions',
          component: () => import('@/views/MyPermissionsPage.vue'),
          meta: { roles: ['USER'] },
        },
        {
          // GNB 권한 메뉴와 마이페이지에서 이동
          path: 'data/granted-permissions',
          name: 'granted-permissions',
          component: () => import('@/views/GrantedPermissionsPage.vue'),
          meta: { roles: ['USER'] },
        },
        {
          path: 'admin/permission-requests',
          name: 'admin-permission-requests',
          component: () => import('@/views/admin/PermissionRequestsPage.vue'),
          meta: { roles: ['ADMIN'] },
        },
        {
          path: 'admin/permission-history',
          name: 'admin-permission-history',
          component: () => import('@/views/admin/PermissionHistoryPage.vue'),
          meta: { roles: ['ADMIN'] },
        },
        {
          path: 'admin/accounts',
          name: 'admin-accounts',
          component: () => import('@/views/admin/AdminAccountsPage.vue'),
          meta: { roles: ['SUPER_ADMIN'] },
        },
        {
          // GNB의 프로필 메뉴에서 이동
          path: 'mypage',
          name: 'mypage',
          component: () => import('@/views/MyPage.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/error/NotFoundPage.vue'),
      meta: { public: true },
    },
    ...sampleRoutes,
  ],
})

// setupGuards(router)
setupRoleGuard(router)
export default router
