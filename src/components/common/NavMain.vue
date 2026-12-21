<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import type { BreadcrumbEntry, NavItem, NavSubItem } from './types'
import { trailKey } from './utils'

withDefaults(
  defineProps<{
    items: NavItem[]
    label?: string
  }>(),
  { label: 'Platform' },
)

const emit = defineEmits<{
  /** 메뉴 클릭 시 선택된 경로 (예: [Playground, History]) */
  select: [trail: BreadcrumbEntry[]]
}>()

// 현재 선택된 메뉴 키 (trailKey 형식). v-model:active 로 부모와 공유
const active = defineModel<string>('active')

function trailOf(item: NavItem, subItem?: NavSubItem): BreadcrumbEntry[] {
  const trail: BreadcrumbEntry[] = [{ title: item.title, href: item.url }]
  if (subItem) trail.push({ title: subItem.title, href: subItem.url })
  return trail
}

function isActive(item: NavItem, subItem?: NavSubItem) {
  return active.value === trailKey(trailOf(item, subItem))
}

function select(item: NavItem, subItem?: NavSubItem) {
  const trail = trailOf(item, subItem)
  active.value = trailKey(trail)
  emit('select', trail)
}
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <template v-for="item in items" :key="item.title">
        <!-- 하위 메뉴가 있으면 접기/펼치기 -->
        <Collapsible
          v-if="item.items?.length"
          as-child
          :default-open="item.isActive"
          class="group/collapsible"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger as-child>
              <SidebarMenuButton :tooltip="item.title">
                <component :is="item.icon" v-if="item.icon" />
                <span>{{ item.title }}</span>
                <ChevronRight
                  class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem v-for="subItem in item.items" :key="subItem.title">
                  <SidebarMenuSubButton as-child :is-active="isActive(item, subItem)">
                    <a :href="subItem.url" @click="select(item, subItem)">
                      <span>{{ subItem.title }}</span>
                    </a>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

        <!-- 하위 메뉴가 없으면 단일 링크 -->
        <SidebarMenuItem v-else>
          <SidebarMenuButton as-child :tooltip="item.title" :is-active="isActive(item)">
            <a :href="item.url" @click="select(item)">
              <component :is="item.icon" v-if="item.icon" />
              <span>{{ item.title }}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>
