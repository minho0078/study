<script setup lang="ts">
// shadcn-vue sidebar 예제 (sidebar-07: 아이콘으로 접히는 사이드바)
// 하위 화면은 router/sidebarDemoRoutes.ts 에 정의되어 있고, 브레드크럼·활성 메뉴는 현재 라우트 기준
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from '@lucide/vue'
import { RouterView } from 'vue-router'
import { toast } from 'vue-sonner'
import {
  AppSidebar,
  PageHeader,
  type NavItem,
  type NavProject,
  type NavProjectAction,
  type SidebarUser,
  type Zone,
} from '@/components/common'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useBreadcrumbs } from '@/composables/useBreadcrumbs'

// 샘플 데이터
const user: SidebarUser = {
  name: 'shadcn',
  email: 'm@example.com',
  avatar: '/avatars/shadcn.jpg',
}

const zones: Zone[] = [
  { name: 'Acme Inc', logo: GalleryVerticalEnd, plan: 'Enterprise' },
  { name: 'Acme Corp.', logo: AudioWaveform, plan: 'Startup' },
  { name: 'Evil Corp.', logo: Command, plan: 'Free' },
]

const navMain: NavItem[] = [
  {
    title: 'Playground',
    icon: SquareTerminal,
    items: [
      { title: 'History', to: { name: 'sidebar-playground-history' } },
      { title: 'Starred', to: { name: 'sidebar-playground-starred' } },
      { title: 'Settings', to: { name: 'sidebar-playground-settings' } },
    ],
  },
  {
    title: 'Models',
    icon: Bot,
    items: [
      { title: 'Genesis', to: { name: 'sidebar-models-genesis' } },
      { title: 'Explorer', to: { name: 'sidebar-models-explorer' } },
      { title: 'Quantum', to: { name: 'sidebar-models-quantum' } },
    ],
  },
  {
    title: 'Documentation',
    icon: BookOpen,
    items: [
      { title: 'Introduction', to: { name: 'sidebar-documentation-introduction' } },
      { title: 'Get Started', to: { name: 'sidebar-documentation-get-started' } },
      { title: 'Tutorials', to: { name: 'sidebar-documentation-tutorials' } },
      { title: 'Changelog', to: { name: 'sidebar-documentation-changelog' } },
    ],
  },
  {
    title: 'Settings',
    icon: Settings2,
    items: [
      { title: 'General', to: { name: 'sidebar-settings-general' } },
      { title: 'Zone', to: { name: 'sidebar-settings-zone' } },
      { title: 'Billing', to: { name: 'sidebar-settings-billing' } },
      { title: 'Limits', to: { name: 'sidebar-settings-limits' } },
    ],
  },
]

const projects: NavProject[] = [
  {
    name: 'Design Engineering',
    to: { name: 'sidebar-projects-design-engineering' },
    icon: Frame,
  },
  { name: 'Sales & Marketing', to: { name: 'sidebar-projects-sales-marketing' }, icon: PieChart },
  { name: 'Travel', to: { name: 'sidebar-projects-travel' }, icon: Map },
]

// 현재 라우트(route.matched)의 meta.breadcrumb 로 브레드크럼 생성
const breadcrumbs = useBreadcrumbs()

function onProjectAction(action: NavProjectAction, project: NavProject) {
  toast(`${project.name}: ${action}`)
}
</script>

<template>
  <SidebarProvider>
    <AppSidebar
      :zones="zones"
      :nav-main="navMain"
      :projects="projects"
      :user="user"
      @project-action="onProjectAction"
      @logout="toast('Log out')"
    />
    <SidebarInset>
      <PageHeader :breadcrumbs="breadcrumbs" />
      <RouterView />
    </SidebarInset>
  </SidebarProvider>
</template>
