<script setup lang="ts">
import { ChevronRight, ShieldCheck } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ErrorMessage, UserAvatar } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/composables/useCurrentUser'
import { canAccess } from '@/router/guards'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const user = useCurrentUser()
const router = useRouter()

const allMenus = [
  {
    title: '내 권한 목록',
    description: '사용할 수 있는 데이터와 기간',
    to: { name: 'granted-permissions' },
    icon: ShieldCheck,
  },
]
const menus = computed(() => allMenus.filter(({ to }) => canAccess(router.resolve(to).meta)))
</script>

<template>
  <section class="mx-auto w-full max-w-3xl space-y-6">
    <h1 class="text-2xl font-semibold">마이페이지</h1>

    <div class="bg-background flex items-center gap-4 rounded-lg border p-6">
      <template v-if="user">
        <UserAvatar :name="user.name" />
        <div class="min-w-0">
          <p class="truncate font-medium">{{ user.name }}</p>
          <p class="text-muted-foreground truncate text-sm">{{ user.email }}</p>
          <p v-if="user.department" class="text-muted-foreground truncate text-sm">
            {{ user.department }}
          </p>
        </div>
      </template>
      <div v-else-if="auth.userStatus === 'loading'" role="status" class="flex items-center gap-4">
        <span class="sr-only">사용자 정보를 불러오는 중</span>
        <Skeleton class="size-8 rounded-lg" />
        <div class="space-y-2">
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-3.5 w-40" />
        </div>
      </div>
      <div v-else class="flex flex-1 flex-wrap items-center justify-between gap-3">
        <template v-if="auth.loadError">
          <ErrorMessage title="사용자 정보를 불러오지 못했습니다." :error="auth.loadError" />
          <Button variant="outline" size="sm" @click="auth.fetchMe()">다시 시도</Button>
        </template>
        <template v-else>
          <p class="text-sm">로그인하면 내 정보를 볼 수 있습니다.</p>
          <Button as-child variant="outline" size="sm">
            <RouterLink :to="{ name: 'login', query: { redirect: '/mypage' } }">로그인</RouterLink>
          </Button>
        </template>
      </div>
    </div>

    <nav
      v-if="menus.length"
      aria-label="마이페이지 메뉴"
      class="bg-background overflow-hidden rounded-lg border"
    >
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
