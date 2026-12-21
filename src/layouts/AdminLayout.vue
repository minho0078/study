<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { LayoutDashboard, LogOut, ShieldCheck, Users } from '@lucide/vue'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const icons: Record<string, Component> = {
  dashboard: LayoutDashboard,
  members: Users,
}

// 라우트 정의(meta.title)로 메뉴를 만들고, 권한 없는 메뉴는 숨김
const menus = computed(() =>
  router
    .getRoutes()
    .filter((r) => r.name && r.meta.title)
    .filter((r) => !r.meta.roles?.length || auth.hasRole(...r.meta.roles))
    .map((r) => ({
      name: String(r.name),
      title: r.meta.title!,
      icon: icons[String(r.name)],
    })),
)

const currentTitle = computed(() => route.meta.title ?? '')
</script>

<template>
  <SidebarProvider>
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" as-child>
              <RouterLink :to="{ name: 'dashboard' }">
                <div
                  class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
                >
                  <ShieldCheck class="size-4" />
                </div>
                <span class="truncate font-semibold">관리자</span>
              </RouterLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>메뉴</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="menu in menus" :key="menu.name">
                <SidebarMenuButton
                  as-child
                  :is-active="route.name === menu.name"
                  :tooltip="menu.title"
                >
                  <RouterLink :to="{ name: menu.name }">
                    <component :is="menu.icon" v-if="menu.icon" />
                    <span>{{ menu.title }}</span>
                  </RouterLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="로그아웃" @click="auth.logout()">
              <LogOut />
              <span>로그아웃</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>

    <SidebarInset>
      <header class="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
        <span class="text-sm font-medium">{{ currentTitle }}</span>

        <span v-if="auth.user" class="ml-auto text-sm">
          {{ auth.user.name }}
          <span v-if="auth.user.department" class="text-muted-foreground">
            · {{ auth.user.department }}
          </span>
        </span>
      </header>

      <main class="flex-1 p-6">
        <RouterView />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
