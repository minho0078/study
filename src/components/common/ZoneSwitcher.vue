<script setup lang="ts">
import { ChevronsUpDown, Plus } from '@lucide/vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import type { Zone } from './types'

const props = withDefaults(
  defineProps<{
    zones: Zone[]
    label?: string
  }>(),
  { label: 'Zones' },
)

const emit = defineEmits<{
  add: []
}>()

// v-model:active-zone 으로 선택된 zone을 부모와 공유 (지정하지 않으면 첫 번째 zone)
const activeZone = defineModel<Zone>('activeZone')
if (!activeZone.value) activeZone.value = props.zones[0]

const { isMobile } = useSidebar()
</script>

<template>
  <SidebarMenu v-if="activeZone">
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <div
              class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
            >
              <component :is="activeZone.logo" class="size-4" />
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{{ activeZone.name }}</span>
              <span class="truncate text-xs">{{ activeZone.plan }}</span>
            </div>
            <ChevronsUpDown class="ml-auto" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
          :side-offset="4"
        >
          <DropdownMenuLabel class="text-muted-foreground text-xs">{{ label }}</DropdownMenuLabel>
          <DropdownMenuItem
            v-for="(zone, index) in zones"
            :key="zone.name"
            class="gap-2 p-2"
            @select="activeZone = zone"
          >
            <div class="flex size-6 items-center justify-center rounded-sm border">
              <component :is="zone.logo" class="size-3.5 shrink-0" />
            </div>
            {{ zone.name }}
            <DropdownMenuShortcut>⌘{{ index + 1 }}</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem class="gap-2 p-2" @select="emit('add')">
            <div class="flex size-6 items-center justify-center rounded-md border bg-transparent">
              <Plus class="size-4" />
            </div>
            <div class="text-muted-foreground font-medium">Add zone</div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
