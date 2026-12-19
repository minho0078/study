<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { LayoutDashboard, LogOut, Users } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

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
</script>

<template>
  <div class="flex min-h-screen">
    <aside class="flex w-56 flex-col border-r bg-muted/40">
      <div class="px-4 py-5 text-lg font-semibold">관리자</div>

      <nav class="flex-1 space-y-1 px-2">
        <RouterLink
          v-for="menu in menus"
          :key="menu.name"
          :to="{ name: menu.name }"
          class="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
          exact-active-class="bg-accent font-medium"
        >
          <component :is="menu.icon" v-if="menu.icon" class="size-4" />
          {{ menu.title }}
        </RouterLink>
      </nav>
    </aside>

    <div class="flex flex-1 flex-col">
      <header class="flex h-14 items-center justify-end gap-3 border-b px-6">
        <span class="text-sm">
          {{ auth.user?.name }}
          <span v-if="auth.user?.department" class="text-muted-foreground">
            · {{ auth.user.department }}
          </span>
        </span>
        <Button variant="ghost" size="sm" @click="auth.logout()">
          <LogOut class="size-4" />
          로그아웃
        </Button>
      </header>

      <main class="flex-1 p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
