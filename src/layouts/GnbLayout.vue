<script setup lang="ts">
// 상단 GNB가 있는 레이아웃
import { Database, Search } from '@lucide/vue'
import { RouterView } from 'vue-router'
import { AppGnb, type NavItem } from '@/components/common'
import { useCurrentUser } from '@/composables/useCurrentUser'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const user = useCurrentUser()

const menus: NavItem[] = [
  {
    title: '검색',
    icon: Search,
    items: [
      { title: '메인', to: { name: 'main' } },
      { title: '검색 결과', to: { name: 'search' } },
    ],
  },
  {
    title: 'Data',
    icon: Database,
    items: [
      { title: '권한 신청', to: { name: 'permission-request' } },
      { title: '내 권한 현황', to: { name: 'my-permissions' } },
    ],
  },
]
</script>

<template>
  <div class="flex min-h-svh flex-col">
    <AppGnb
      title="Portal"
      :home-to="{ name: 'main' }"
      :items="menus"
      :user="user"
      @logout="auth.logout()"
    />
    <main class="flex flex-1 flex-col p-6">
      <RouterView />
    </main>
  </div>
</template>
