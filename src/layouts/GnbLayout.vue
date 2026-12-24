<script setup lang="ts">
// 상단 GNB가 있는 레이아웃
import { ClipboardList, KeyRound, ListTree, ShieldCheck } from '@lucide/vue'
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { AppGnb, type NavItem } from '@/components/layout'
import { useCurrentUser } from '@/composables/useCurrentUser'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const user = useCurrentUser()

// 검색 화면의 검색어(?q=)를 검색창에도 표시
const keyword = computed(() => {
  const { q } = route.query
  return route.name === 'search' && typeof q === 'string' ? q.trim() : ''
})

const menus: NavItem[] = [
  {
    title: '탐색',
    description: '필요한 데이터를 찾아보세요',
    items: [
      {
        title: '오픈메타데이터',
        to: { name: 'search' },
        icon: ListTree,
        description: '전체 데이터 자산을 한눈에 둘러보기',
      },
    ],
  },
  {
    title: '권한',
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
      {
        title: '내 권한 목록',
        to: { name: 'granted-permissions' },
        icon: ShieldCheck,
        description: '사용할 수 있는 데이터와 기간',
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
      :user-status="auth.userStatus"
      :show-search="route.name !== 'main'"
      :keyword="keyword"
      @login="router.push({ name: 'login', query: { redirect: route.fullPath } })"
      @logout="auth.logout()"
      @retry-user="auth.fetchMe()"
    />
    <!-- 자체 사이드바가 있는 화면은 SidebarInset이 main 영역을 만듦 -->
    <RouterView v-if="route.meta.sidebar" />
    <main v-else class="flex flex-1 flex-col p-6">
      <RouterView />
    </main>
  </div>
</template>
