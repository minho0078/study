<script setup lang="ts">
// 상단 GNB가 있는 레이아웃
import {
  ClipboardCheck,
  ClipboardList,
  Inbox,
  KeyRound,
  ListTree,
  ShieldCheck,
  UserCog,
} from '@lucide/vue'
import { computed, useTemplateRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { AppGnb, type NavItem } from '@/components/layout'
import { useCurrentUser } from '@/composables/useCurrentUser'
import { useScrollArea } from '@/composables/useScrollArea'
import { canAccess } from '@/router/guards'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const user = useCurrentUser()

const scrollArea = useTemplateRef('scrollArea')
useScrollArea(scrollArea)

// 검색 화면의 검색어(?q=)를 검색창에도 표시
const keyword = computed(() => {
  const { q } = route.query
  return route.name === 'search' && typeof q === 'string' ? q.trim() : ''
})

// 화면을 연 뒤에 역할을 알게 된 경우 (사용자 정보를 다시 불러온 경우 등)
watch(
  () => auth.role,
  (role) => {
    if (role && !canAccess(route.meta)) {
      router.replace({ name: 'forbidden', query: { from: route.fullPath } })
    }
  },
)

const allMenus: NavItem[] = [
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
  {
    title: '권한 관리',
    description: '데이터 사용 권한을 관리하세요',
    items: [
      {
        title: '권한 요청 목록',
        to: { name: 'admin-permission-requests' },
        icon: Inbox,
        description: '검토를 기다리는 신청을 승인하거나 반려',
      },
      {
        title: '권한 승인 내역',
        to: { name: 'admin-permission-history' },
        icon: ClipboardCheck,
        description: '승인하거나 반려한 신청',
      },
      {
        title: 'ADMIN 관리',
        to: { name: 'admin-accounts' },
        icon: UserCog,
        description: 'ADMIN 임명과 해제',
      },
    ],
  },
]
/** 현재 역할로 볼 수 있는 화면만 표시 (라우트의 meta.roles를 따름) */
const menus = computed(() =>
  allMenus
    .map((menu) => ({
      ...menu,
      items: menu.items?.filter((item) => canAccess(router.resolve(item.to).meta)),
    }))
    .filter((menu) => menu.to || menu.items?.length),
)
</script>

<template>
  <div class="flex h-svh flex-col">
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
    <!-- GNB 아래만 스크롤. 스크롤바가 생겨도 본문이 밀리지 않고 GNB와 가운데가 맞도록 양쪽에 자리를 비워 둠.
         좁은 화면은 대부분 스크롤바가 자리를 차지하지 않는 휴대폰이라 비우지 않음 -->
    <div
      ref="scrollArea"
      data-scroll-area
      class="min-h-0 flex-1 overflow-y-auto md:[scrollbar-gutter:stable_both-edges]"
    >
      <div class="flex min-h-full flex-col">
        <!-- 자체 사이드바가 있는 화면은 SidebarInset이 main 영역을 만듦 -->
        <RouterView v-if="route.meta.sidebar" />
        <main v-else class="flex flex-1 flex-col p-6">
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>
