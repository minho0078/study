<script setup lang="ts">
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  type SidebarProps,
  useSidebar,
} from '@/components/ui/sidebar'
import NavMain from './NavMain.vue'
import NavProjects from './NavProjects.vue'
import NavUser from './NavUser.vue'
import TeamSwitcher from './TeamSwitcher.vue'
import type {
  BreadcrumbEntry,
  NavItem,
  NavProject,
  NavProjectAction,
  SidebarUser,
  Team,
} from './types'

// 데이터만 넘기면 팀 전환 · 메인 메뉴 · 프로젝트 · 사용자 메뉴가 구성되는 사이드바
// 각 영역은 slot(header / content / footer)으로 통째로 교체할 수 있음
const props = withDefaults(
  defineProps<
    SidebarProps & {
      teams?: Team[]
      navMain?: NavItem[]
      navMainLabel?: string
      projects?: NavProject[]
      projectsLabel?: string
      user?: SidebarUser
    }
  >(),
  { collapsible: 'icon' },
)

const emit = defineEmits<{
  projectAction: [action: NavProjectAction, project: NavProject]
  logout: []
  /** 메뉴(메인 · 프로젝트) 클릭 시 선택된 경로 → 브레드크럼에 그대로 사용 가능 */
  select: [trail: BreadcrumbEntry[]]
}>()

// 현재 선택된 메뉴 키. 메인 메뉴와 프로젝트가 같은 값을 공유해 한 곳만 활성 표시됨
const active = defineModel<string>('active')

const { isMobile, setOpenMobile } = useSidebar()

function onSelect(trail: BreadcrumbEntry[]) {
  // 모바일에서는 메뉴를 고르면 시트를 닫아 본문(브레드크럼)이 보이게 함
  if (isMobile.value) setOpenMobile(false)
  emit('select', trail)
}
</script>

<template>
  <Sidebar
    :side="props.side"
    :variant="props.variant"
    :collapsible="props.collapsible"
    :class="props.class"
  >
    <SidebarHeader v-if="$slots.header || teams?.length">
      <slot name="header">
        <TeamSwitcher v-if="teams?.length" :teams="teams" />
      </slot>
    </SidebarHeader>
    <SidebarContent>
      <slot name="content">
        <NavMain
          v-if="navMain?.length"
          v-model:active="active"
          :items="navMain"
          :label="navMainLabel"
          @select="onSelect"
        />
        <NavProjects
          v-if="projects?.length"
          v-model:active="active"
          :projects="projects"
          :label="projectsLabel"
          @select="onSelect"
          @action="(action, project) => emit('projectAction', action, project)"
        />
      </slot>
    </SidebarContent>
    <SidebarFooter v-if="$slots.footer || user">
      <slot name="footer">
        <NavUser v-if="user" :user="user" @logout="emit('logout')" />
      </slot>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
