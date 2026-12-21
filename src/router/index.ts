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
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardPage.vue'),
          meta: { title: '대시보드' },
        },
        {
          path: 'members',
          name: 'members',
          component: () => import('@/views/MembersPage.vue'),
          meta: { title: '회원 관리', roles: ['ADMIN', 'MANAGER'] },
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
      path: '/sidebar',
      name: 'sidebar',
      component: () => import('@/views/SidebarPage.vue'),
      meta: { public: true },
      redirect: { name: 'sidebar-playground-history' },
      children: sidebarDemoRoutes,
    },
  ],
})

// setupGuards(router)
export default router
