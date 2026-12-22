<script setup lang="ts">
import { ChevronUp, Folder, Forward, MoreHorizontal, Trash2 } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import type { NavProject, NavProjectAction } from './types'
import { useRouteActive } from './utils'

const props = withDefaults(
  defineProps<{
    projects: NavProject[]
    label?: string
    /** 목록 끝의 "More" 버튼 표시 여부 (숨겨진 프로젝트가 있을 때만 보임) */
    showMore?: boolean
    /** 접혀 있을 때 보여 줄 프로젝트 개수 */
    visibleCount?: number
  }>(),
  { label: 'Projects', showMore: true, visibleCount: 3 },
)

const emit = defineEmits<{
  action: [action: NavProjectAction, project: NavProject]
  /** More 버튼으로 목록을 펼쳤을 때 */
  more: []
}>()

const { isMobile } = useSidebar()
const { route, isActive } = useRouteActive()

// More 를 누르면 모든 프로젝트를 펼치고, 다시 누르면 visibleCount 개만 남기고 접음
const expanded = ref(false)

const hasHidden = computed(() => props.projects.length > props.visibleCount)
const visibleProjects = computed(() =>
  expanded.value || !props.showMore ? props.projects : props.projects.slice(0, props.visibleCount),
)

// 숨겨진 프로젝트의 화면이 열려 있으면 활성 메뉴가 보이도록 펼침
const hiddenActive = () => props.projects.slice(props.visibleCount).some((p) => isActive(p.to))

// zone 전환 등으로 목록이 바뀌면 다시 접음 (현재 화면이 숨겨진 프로젝트면 펼친 채로)
watch(
  () => props.projects,
  () => {
    expanded.value = hiddenActive()
  },
  { immediate: true },
)

watch(
  () => route.path,
  () => {
    if (hiddenActive()) expanded.value = true
  },
)

function toggleExpanded() {
  expanded.value = !expanded.value
  if (expanded.value) emit('more')
}
</script>

<template>
  <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <SidebarMenuItem v-for="item in visibleProjects" :key="item.name">
        <SidebarMenuButton as-child :is-active="isActive(item.to)">
          <RouterLink :to="item.to">
            <component :is="item.icon" />
            <span>{{ item.name }}</span>
          </RouterLink>
        </SidebarMenuButton>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <SidebarMenuAction show-on-hover>
              <MoreHorizontal />
              <span class="sr-only">More</span>
            </SidebarMenuAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            class="w-48 rounded-lg"
            :side="isMobile ? 'bottom' : 'right'"
            :align="isMobile ? 'end' : 'start'"
          >
            <DropdownMenuItem @select="emit('action', 'view', item)">
              <Folder class="text-muted-foreground" />
              <span>View Project</span>
            </DropdownMenuItem>
            <DropdownMenuItem @select="emit('action', 'share', item)">
              <Forward class="text-muted-foreground" />
              <span>Share Project</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem @select="emit('action', 'delete', item)">
              <Trash2 class="text-muted-foreground" />
              <span>Delete Project</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      <SidebarMenuItem v-if="showMore && hasHidden">
        <SidebarMenuButton
          class="text-sidebar-foreground/70"
          :aria-expanded="expanded"
          @click="toggleExpanded"
        >
          <component
            :is="expanded ? ChevronUp : MoreHorizontal"
            class="text-sidebar-foreground/70"
          />
          <span>{{ expanded ? 'Less' : 'More' }}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
</template>
