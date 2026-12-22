<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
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
import ZoneSwitcher from './ZoneSwitcher.vue'
import type { NavItem, NavProject, NavProjectAction, SidebarUser, Zone } from './types'

// 데이터만 넘기면 zone 전환 · 메인 메뉴 · 프로젝트 · 사용자 메뉴가 구성되는 사이드바
// 각 영역은 slot(header / content / footer)으로 통째로 교체할 수 있음
const props = withDefaults(
  defineProps<
    SidebarProps & {
      zones?: Zone[]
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
}>()

const route = useRoute()
const { isMobile, setOpenMobile } = useSidebar()

// 모바일에서는 메뉴로 화면을 이동하면 시트를 닫아 본문이 보이게 함
watch(
  () => route.fullPath,
  () => {
    if (isMobile.value) setOpenMobile(false)
  },
)
</script>

<template>
  <Sidebar
    :side="props.side"
    :variant="props.variant"
    :collapsible="props.collapsible"
    :class="props.class"
  >
    <SidebarHeader v-if="$slots.header || zones?.length">
      <slot name="header">
        <ZoneSwitcher v-if="zones?.length" :zones="zones" />
      </slot>
    </SidebarHeader>
    <SidebarContent>
      <slot name="content">
        <NavMain v-if="navMain?.length" :items="navMain" :label="navMainLabel" />
        <NavProjects
          v-if="projects?.length"
          :projects="projects"
          :label="projectsLabel"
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
