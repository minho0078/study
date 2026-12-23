<script setup lang="ts">
import { ChevronRight, ShieldCheck } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { UserAvatar } from '@/components/common'
import { useCurrentUser } from '@/composables/useCurrentUser'

const user = useCurrentUser()

const menus = [
  {
    title: '내 권한 목록',
    description: '사용할 수 있는 데이터와 기간',
    to: { name: 'granted-permissions' },
    icon: ShieldCheck,
  },
]
</script>

<template>
  <section class="mx-auto w-full max-w-3xl space-y-6">
    <h1 class="text-2xl font-semibold">마이페이지</h1>

    <div class="flex items-center gap-4 rounded-lg border p-6">
      <UserAvatar :name="user.name" />
      <div class="min-w-0">
        <p class="truncate font-medium">{{ user.name }}</p>
        <p class="text-muted-foreground truncate text-sm">{{ user.email }}</p>
        <p v-if="user.department" class="text-muted-foreground truncate text-sm">
          {{ user.department }}
        </p>
      </div>
    </div>

    <nav aria-label="마이페이지 메뉴" class="overflow-hidden rounded-lg border">
      <ul class="divide-y">
        <li v-for="menu in menus" :key="menu.title">
          <RouterLink
            :to="menu.to"
            class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-4 px-6 py-4 outline-none focus-visible:ring-3 focus-visible:ring-inset"
          >
            <component :is="menu.icon" class="size-5 shrink-0" />
            <span class="min-w-0 flex-1">
              <span class="block font-medium">{{ menu.title }}</span>
              <span class="text-muted-foreground block text-sm">{{ menu.description }}</span>
            </span>
            <ChevronRight class="text-muted-foreground size-4 shrink-0" />
          </RouterLink>
        </li>
      </ul>
    </nav>
  </section>
</template>
