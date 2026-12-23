<script setup lang="ts">
import { ChevronsUpDown } from '@lucide/vue'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import NavUserMenu from './NavUserMenu.vue'
import UserAvatar from './UserAvatar.vue'
import type { SidebarUser } from './types'

defineProps<{
  user: SidebarUser
}>()

const emit = defineEmits<{
  logout: []
}>()

const { isMobile } = useSidebar()
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <NavUserMenu :user="user" :side="isMobile ? 'bottom' : 'right'" @logout="emit('logout')">
        <SidebarMenuButton
          size="lg"
          class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <UserAvatar :name="user.name" :src="user.avatar" />
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-medium">{{ user.name }}</span>
            <span class="truncate text-xs">{{ user.email }}</span>
          </div>
          <ChevronsUpDown class="ml-auto size-4" />
        </SidebarMenuButton>
      </NavUserMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
