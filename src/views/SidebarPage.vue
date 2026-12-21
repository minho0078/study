<script setup lang="ts">
// shadcn-vue sidebar 예제 (sidebar-07: 아이콘으로 접히는 사이드바)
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
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import {
  AppSidebar,
  PageHeader,
  trailKey,
  type BreadcrumbEntry,
  type NavItem,
  type NavProject,
  type NavProjectAction,
  type SidebarUser,
  type Team,
} from '@/components/common'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

// 샘플 데이터
const user: SidebarUser = {
  name: 'shadcn',
  email: 'm@example.com',
  avatar: '/avatars/shadcn.jpg',
}

const teams: Team[] = [
  { name: 'Acme Inc', logo: GalleryVerticalEnd, plan: 'Enterprise' },
  { name: 'Acme Corp.', logo: AudioWaveform, plan: 'Startup' },
  { name: 'Evil Corp.', logo: Command, plan: 'Free' },
]

const navMain: NavItem[] = [
  {
    title: 'Playground',
    url: '#',
    icon: SquareTerminal,
    isActive: true,
    items: [
      { title: 'History', url: '#' },
      { title: 'Starred', url: '#' },
      { title: 'Settings', url: '#' },
    ],
  },
  {
    title: 'Models',
    url: '#',
    icon: Bot,
    items: [
      { title: 'Genesis', url: '#' },
      { title: 'Explorer', url: '#' },
      { title: 'Quantum', url: '#' },
    ],
  },
  {
    title: 'Documentation',
    url: '#',
    icon: BookOpen,
    items: [
      { title: 'Introduction', url: '#' },
      { title: 'Get Started', url: '#' },
      { title: 'Tutorials', url: '#' },
      { title: 'Changelog', url: '#' },
    ],
  },
  {
    title: 'Settings',
    url: '#',
    icon: Settings2,
    items: [
      { title: 'General', url: '#' },
      { title: 'Team', url: '#' },
      { title: 'Billing', url: '#' },
      { title: 'Limits', url: '#' },
    ],
  },
]

const projects: NavProject[] = [
  { name: 'Design Engineering', url: '#', icon: Frame },
  { name: 'Sales & Marketing', url: '#', icon: PieChart },
  { name: 'Travel', url: '#', icon: Map },
]

// 왼쪽 메뉴에서 선택한 경로가 그대로 브레드크럼이 됨 (처음엔 Playground > History)
const breadcrumbs = ref<BreadcrumbEntry[]>([
  { title: 'Playground', href: '#' },
  { title: 'History', href: '#' },
])
// 사이드바의 활성 메뉴 표시용 키
const activeMenu = ref(trailKey(breadcrumbs.value))

function onMenuSelect(trail: BreadcrumbEntry[]) {
  breadcrumbs.value = trail
}

function onProjectAction(action: NavProjectAction, project: NavProject) {
  toast(`${project.name}: ${action}`)
}
</script>

<template>
  <SidebarProvider>
    <AppSidebar
      v-model:active="activeMenu"
      :teams="teams"
      :nav-main="navMain"
      :projects="projects"
      :user="user"
      @select="onMenuSelect"
      @project-action="onProjectAction"
      @logout="toast('Log out')"
    />
    <SidebarInset>
      <PageHeader :breadcrumbs="breadcrumbs" />
      <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div class="grid auto-rows-min gap-4 md:grid-cols-3">
          <div class="bg-muted/50 aspect-video rounded-xl" />
          <div class="bg-muted/50 aspect-video rounded-xl" />
          <div class="bg-muted/50 aspect-video rounded-xl" />
        </div>
        <div class="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
