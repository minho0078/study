<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter, type RouteLocationRaw } from 'vue-router'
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
import { useRouteActive } from './utils'

// 데이터만 넘기면 zone 전환 · 메인 메뉴 · 프로젝트 · 사용자 메뉴가 구성되는 사이드바
// 각 영역은 slot(header / content / footer)으로 통째로 교체할 수 있음
// zone 에 navMain · projects 가 있으면 선택된 zone 의 메뉴를 보여 줌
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

const router = useRouter()
const { route, isActive } = useRouteActive()
const { isMobile, setOpenMobile } = useSidebar()

// v-model:active-zone 으로 선택된 zone 을 부모와 공유
const activeZone = defineModel<Zone>('activeZone')

const zoneNavMain = (zone?: Zone) => zone?.navMain ?? props.navMain ?? []
const zoneProjects = (zone?: Zone) => zone?.projects ?? props.projects ?? []

// zone 의 메뉴가 가리키는 라우트 목록 (메인 메뉴 순서대로, 그다음 프로젝트)
function zoneRoutes(zone?: Zone): RouteLocationRaw[] {
  const navRoutes = zoneNavMain(zone).flatMap((item) =>
    item.items?.length ? item.items.map((sub) => sub.to) : item.to ? [item.to] : [],
  )
  return [...navRoutes, ...zoneProjects(zone).map((project) => project.to)]
}

const hasCurrentRoute = (zone?: Zone) => zoneRoutes(zone).some((to) => isActive(to))

// 현재 라우트를 메뉴로 가진 zone (새로고침 · 주소 공유 시 URL 기준으로 zone 을 맞추기 위함)
const findZoneByRoute = () => props.zones?.find(hasCurrentRoute)

if (!activeZone.value) activeZone.value = findZoneByRoute() ?? props.zones?.[0]

const navMainItems = computed(() => zoneNavMain(activeZone.value))
const projectItems = computed(() => zoneProjects(activeZone.value))

// zone 을 바꿨는데 현재 화면이 그 zone 의 메뉴에 없으면 그 zone 의 첫 메뉴로 이동
watch(activeZone, (zone) => {
  if (!zone || hasCurrentRoute(zone)) return
  const [first] = zoneRoutes(zone)
  if (first) router.push(first)
})

watch(
  () => route.fullPath,
  () => {
    // 모바일에서는 메뉴로 화면을 이동하면 시트를 닫아 본문이 보이게 함
    if (isMobile.value) setOpenMobile(false)

    // 뒤로 가기 등으로 다른 zone 의 화면이 열리면 그 zone 으로 전환
    if (hasCurrentRoute(activeZone.value)) return
    const zone = findZoneByRoute()
    if (zone) activeZone.value = zone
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
        <ZoneSwitcher v-if="zones?.length" v-model:active-zone="activeZone" :zones="zones" />
      </slot>
    </SidebarHeader>
    <SidebarContent>
      <slot name="content">
        <NavMain v-if="navMainItems.length" :items="navMainItems" :label="navMainLabel" />
        <NavProjects
          v-if="projectItems.length"
          :projects="projectItems"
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
