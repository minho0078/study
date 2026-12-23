<script setup lang="ts">
// 상단 GNB가 있는 레이아웃
import { ClipboardList, House, KeyRound, ListTree } from '@lucide/vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { AppGnb, LakeLayers, LakeLogo, type NavItem } from '@/components/common'
import { useCurrentUser } from '@/composables/useCurrentUser'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const user = useCurrentUser()

const menus: NavItem[] = [
  {
    title: '검색',
    description: '필요한 데이터를 찾아보세요',
    items: [
      {
        title: '메인',
        to: { name: 'main' },
        icon: House,
        description: '검색어로 데이터 찾기',
      },
      {
        title: '검색 결과',
        to: { name: 'search' },
        icon: ListTree,
        description: 'Zone부터 컬럼까지 트리로 보기',
      },
    ],
  },
  {
    title: 'Data',
    description: '데이터 사용 권한을 신청하고 확인하세요',
    items: [
      {
        title: '권한 신청',
        to: { name: 'permission-request' },
        icon: KeyRound,
        description: '필요한 데이터의 사용 권한 요청',
      },
      {
        title: '권한 신청 현황',
        to: { name: 'my-permissions' },
        icon: ClipboardList,
        description: '내가 신청한 권한의 처리 상태',
      },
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
      @search="(q) => router.push({ name: 'search', query: { q } })"
      @logout="auth.logout()"
    >
      <template #logo><LakeLogo /></template>
      <template #aside><LakeLayers /></template>
    </AppGnb>
    <!-- 자체 사이드바가 있는 화면은 SidebarInset이 main 영역을 만듦 -->
    <RouterView v-if="route.meta.sidebar" />
    <main v-else class="flex flex-1 flex-col p-6">
      <RouterView />
    </main>
  </div>
</template>
