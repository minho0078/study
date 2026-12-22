<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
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
import type { NavItem } from './types'
import { useRouteActive } from './utils'

const props = withDefaults(
  defineProps<{
    items: NavItem[]
    label?: string
  }>(),
  { label: 'Platform' },
)

const { route, isActive } = useRouteActive()

const hasActiveChild = (item: NavItem) => !!item.items?.some((sub) => isActive(sub.to))

// 그룹별 펼침 상태. 처음엔 isActive 이거나 현재 라우트를 포함한 그룹을 펼침
const initialOpen = (items: NavItem[]) =>
  Object.fromEntries(items.map((item) => [item.title, !!item.isActive || hasActiveChild(item)]))

const open = ref<Record<string, boolean>>(initialOpen(props.items))

// zone 전환 등으로 메뉴 목록이 바뀌면 펼침 상태를 새 목록 기준으로 다시 잡음
watch(
  () => props.items,
  (items) => {
    open.value = initialOpen(items)
  },
)

// 뒤로 가기·브레드크럼 등으로 라우트가 바뀌면 해당 그룹을 펼쳐 활성 메뉴가 보이게 함
watch(
  () => route.path,
  () => {
    for (const item of props.items) if (hasActiveChild(item)) open.value[item.title] = true
  },
)
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <template v-for="item in items" :key="item.title">
        <!-- 하위 메뉴가 있으면 접기/펼치기 -->
        <Collapsible
          v-if="item.items?.length"
          v-model:open="open[item.title]"
          as-child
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
                  <SidebarMenuSubButton as-child :is-active="isActive(subItem.to)">
                    <RouterLink :to="subItem.to">
                      <span>{{ subItem.title }}</span>
                    </RouterLink>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

        <!-- 하위 메뉴가 없으면 단일 링크 -->
        <SidebarMenuItem v-else-if="item.to">
          <SidebarMenuButton as-child :tooltip="item.title" :is-active="isActive(item.to)">
            <RouterLink :to="item.to">
              <component :is="item.icon" v-if="item.icon" />
              <span>{{ item.title }}</span>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>
