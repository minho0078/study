<script setup lang="ts">
import { Folder, Forward, MoreHorizontal, Trash2 } from '@lucide/vue'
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
import type { BreadcrumbEntry, NavProject, NavProjectAction } from './types'
import { trailKey } from './utils'

const props = withDefaults(
  defineProps<{
    projects: NavProject[]
    label?: string
    /** 목록 끝의 "More" 버튼 표시 여부 */
    showMore?: boolean
  }>(),
  { label: 'Projects', showMore: true },
)

const emit = defineEmits<{
  action: [action: NavProjectAction, project: NavProject]
  more: []
  /** 프로젝트 클릭 시 선택된 경로 (예: [Projects, Travel]) */
  select: [trail: BreadcrumbEntry[]]
}>()

// 현재 선택된 메뉴 키 (trailKey 형식). v-model:active 로 부모와 공유
const active = defineModel<string>('active')

const { isMobile } = useSidebar()

function trailOf(project: NavProject): BreadcrumbEntry[] {
  return [{ title: props.label }, { title: project.name, href: project.url }]
}

function select(project: NavProject) {
  const trail = trailOf(project)
  active.value = trailKey(trail)
  emit('select', trail)
}
</script>

<template>
  <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <SidebarMenuItem v-for="item in projects" :key="item.name">
        <SidebarMenuButton as-child :is-active="active === trailKey(trailOf(item))">
          <a :href="item.url" @click="select(item)">
            <component :is="item.icon" />
            <span>{{ item.name }}</span>
          </a>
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
      <SidebarMenuItem v-if="showMore">
        <SidebarMenuButton class="text-sidebar-foreground/70" @click="emit('more')">
          <MoreHorizontal class="text-sidebar-foreground/70" />
          <span>More</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
</template>
