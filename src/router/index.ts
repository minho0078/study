import { createRouter, createWebHistory } from 'vue-router'
// import { setupGuards } from './guards'
import { sidebarDemoRoutes } from './sidebarDemoRoutes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginPage.vue'),
      meta: { public: true },
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('@/views/ForbiddenPage.vue'),
      meta: { public: true },
    },
    {
      path: '/dashboard',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardPage.vue'),
          meta: { title: '대시보드' },
        },
        {
          path: '/members',
          name: 'members',
          component: () => import('@/views/MembersPage.vue'),
          meta: { title: '회원 관리', roles: ['ADMIN', 'MANAGER'] },
        },
      ],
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
        },
        {
          path: 'data/my-permissions',
          name: 'my-permissions',
          component: () => import('@/views/MyPermissionsPage.vue'),
        },
        {
          // GNB 권한 메뉴와 마이페이지에서 이동
          path: 'data/granted-permissions',
          name: 'granted-permissions',
          component: () => import('@/views/GrantedPermissionsPage.vue'),
        },
        {
          // GNB·사이드바의 프로필 메뉴에서 이동
          path: 'mypage',
          name: 'mypage',
          component: () => import('@/views/MyPage.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundPage.vue'),
      meta: { public: true },
    },
    {
      path: '/pub',
      name: 'pub',
      component: () => import('@/views/PubPage.vue'),
    },
    {
      path: '/test',
      name: 'test',
      component: () => import('@/views/TestPage.vue'),
      meta: { public: true },
    },
    {
      path: '/sidebar',
      name: 'sidebar',
      component: () => import('@/views/SidebarPage.vue'),
      meta: { public: true },
      redirect: { name: 'sidebar-zone1-platform1-1' },
      children: sidebarDemoRoutes,
    },
  ],
})

// setupGuards(router)
export default router
