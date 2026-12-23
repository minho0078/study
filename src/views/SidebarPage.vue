<script setup lang="ts">
// shadcn-vue sidebar 예제 (sidebar-07: 아이콘으로 접히는 사이드바)
// zone · Platform · Projects 메뉴와 하위 화면은 router/sidebarDemoRoutes.ts 에서 함께 정의
// 브레드크럼 · 활성 메뉴는 현재 라우트 기준
import { RouterView } from 'vue-router'
import { toast } from 'vue-sonner'
import {
  AppSidebar,
  PageHeader,
  type NavProject,
  type NavProjectAction,
  type SidebarUser,
} from '@/components/common'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useBreadcrumbs } from '@/composables/useBreadcrumbs'
import { sidebarDemoZones } from '@/router/sidebarDemoRoutes'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

// 샘플 데이터
const user: SidebarUser = {
  name: 'shadcn',
  email: 'm@example.com',
  avatar: '/avatars/shadcn.jpg',
}

// 현재 라우트(route.matched)의 meta.breadcrumb 로 브레드크럼 생성
const breadcrumbs = useBreadcrumbs()

function onProjectAction(action: NavProjectAction, project: NavProject) {
  toast(`${project.name}: ${action}`)
}
</script>

<template>
  <SidebarProvider>
    <AppSidebar
      :zones="sidebarDemoZones"
      :user="user"
      @project-action="onProjectAction"
      @logout="auth.logout()"
    />
    <SidebarInset>
      <PageHeader :breadcrumbs="breadcrumbs" />
      <RouterView />
    </SidebarInset>
  </SidebarProvider>
</template>
