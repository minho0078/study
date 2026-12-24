<script setup lang="ts">
import { ChevronDown, ChevronsUpDown, UserRound } from '@lucide/vue'
import { onClickOutside } from '@vueuse/core'
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { UserAvatar } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import NavUserMenu from './NavUserMenu.vue'
import SearchForm from './SearchForm.vue'
import type { GnbUser, GnbUserStatus, NavItem } from './types'
import { useRouteActive } from './utils'

// 화면 상단 전역 메뉴(GNB). 하위 메뉴(items)가 있으면 눌러서 화면 너비의 메가메뉴를 펼침
const props = withDefaults(
  defineProps<{
    /** 왼쪽 로고 영역에 표시할 서비스 이름 */
    title: string
    /** 로고를 눌렀을 때 이동할 라우트 */
    homeTo: RouteLocationRaw
    items: NavItem[]
    /** 오른쪽 끝에 표시할 사용자 */
    user?: GnbUser
    /** user가 없을 때 대신 표시할 상태 */
    userStatus?: GnbUserStatus
    /** 가운데 검색창 표시 여부 (본문에 검색창이 있는 화면에서는 끔) */
    showSearch?: boolean
    /** 검색창에 채워 둘 현재 검색어 */
    keyword?: string
  }>(),
  { userStatus: 'guest', showSearch: true, keyword: '' },
)

const emit = defineEmits<{
  login: []
  logout: []
  retryUser: []
}>()

const { route, isActive } = useRouteActive()

const hasActiveChild = (item: NavItem) => !!item.items?.some((sub) => isActive(sub.to))

const header = useTemplateRef('header')
const panelId = useId()

// 펼친 메뉴의 이름 (모두 닫혀 있으면 null)
const openTitle = ref<string | null>(null)
const openItem = computed(() => props.items.find((item) => item.title === openTitle.value))

function toggle(item: NavItem) {
  openTitle.value = openTitle.value === item.title ? null : item.title
}

function close() {
  openTitle.value = null
}

// 메뉴 밖을 누르거나, 초점이 밖으로 나가거나, 화면을 이동하면 닫음
onClickOutside(header, close)
watch(() => route.fullPath, close)

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget
  if (next instanceof Node && !header.value?.contains(next)) close()
}

// 닫히면서 초점을 잃지 않도록 메뉴를 연 버튼으로 되돌림
function onEscape() {
  if (!openItem.value) return
  header.value?.querySelector<HTMLElement>('[aria-expanded="true"][data-gnb-trigger]')?.focus()
  close()
}
</script>

<template>
  <header
    ref="header"
    class="bg-background sticky top-0 z-40 shrink-0 border-b"
    @focusout="onFocusout"
    @keydown.esc="onEscape"
  >
    <!-- 양쪽 열의 너비를 같게 해 검색창을 가운데에 둠. 좁은 화면에서는 검색창을 아랫줄에 표시 -->
    <div
      class="grid grid-cols-[1fr_auto] items-center gap-x-3 px-4 sm:px-8 lg:grid-cols-[minmax(max-content,1fr)_minmax(0,45rem)_minmax(max-content,1fr)] lg:gap-x-6"
    >
      <div class="flex h-16 items-center gap-3 sm:gap-8">
        <RouterLink :to="homeTo" class="text-lg font-bold tracking-tight" @click="close">
          {{ title }}
        </RouterLink>

        <nav aria-label="주 메뉴" class="flex items-center gap-0.5">
          <template v-for="item in items" :key="item.title">
            <Button
              v-if="item.items?.length"
              variant="ghost"
              data-gnb-trigger
              class="h-10 px-3 text-[15px]"
              :class="{
                'bg-accent': openTitle === item.title,
                'font-bold': hasActiveChild(item),
              }"
              :aria-expanded="openTitle === item.title"
              :aria-controls="openTitle === item.title ? panelId : undefined"
              @click="toggle(item)"
            >
              <component :is="item.icon" v-if="item.icon" />
              {{ item.title }}
              <ChevronDown
                class="opacity-60 transition-transform motion-reduce:transition-none"
                :class="{ 'rotate-180': openTitle === item.title }"
              />
            </Button>
            <Button
              v-else-if="item.to"
              as-child
              variant="ghost"
              class="h-10 px-3 text-[15px]"
              :class="{ 'font-bold': isActive(item.to) }"
            >
              <RouterLink :to="item.to">
                <component :is="item.icon" v-if="item.icon" />
                {{ item.title }}
              </RouterLink>
            </Button>
          </template>
        </nav>
      </div>

      <SearchForm
        v-if="showSearch"
        :keyword="keyword"
        compact
        class="order-last col-span-full mx-auto mb-3 lg:order-none lg:col-span-1 lg:mb-0"
        @focusin="close"
      />

      <div class="flex h-16 items-center justify-self-end lg:col-start-3">
        <NavUserMenu v-if="user" :user="user" @logout="emit('logout')">
          <Button variant="ghost" class="h-11 px-2" :aria-label="`${user.name} 사용자 메뉴`">
            <UserAvatar :name="user.name" :src="user.avatar" />
            <!-- 좁은 화면에서는 아바타만 표시 -->
            <div class="hidden max-w-48 text-left text-sm leading-tight sm:grid">
              <span class="truncate font-medium">{{ user.name }}</span>
              <span class="truncate text-xs font-normal">{{ user.email }}</span>
            </div>
            <ChevronsUpDown class="hidden sm:block" />
          </Button>
        </NavUserMenu>
        <div
          v-else-if="userStatus === 'loading'"
          role="status"
          class="flex items-center gap-2 px-2"
        >
          <span class="sr-only">사용자 정보를 불러오는 중</span>
          <Skeleton class="size-8 rounded-lg" />
          <div class="hidden space-y-1.5 sm:block">
            <Skeleton class="h-3.5 w-16" />
            <Skeleton class="h-3 w-28" />
          </div>
        </div>
        <Button
          v-else-if="userStatus === 'error'"
          variant="ghost"
          class="h-11 px-2"
          title="사용자 정보를 불러오지 못했습니다."
          aria-label="사용자 정보 없음, 다시 시도"
          @click="emit('retryUser')"
        >
          <span
            class="bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-lg"
          >
            <UserRound />
          </span>
          <span class="hidden text-left text-sm leading-tight sm:grid">
            <span class="font-medium">사용자 정보 없음</span>
            <span class="text-muted-foreground text-xs font-normal">다시 시도</span>
          </span>
        </Button>
        <Button v-else variant="outline" class="h-10 px-4" @click="emit('login')">로그인</Button>
      </div>
    </div>

    <div
      v-if="openItem"
      :id="panelId"
      class="bg-background absolute inset-x-0 top-full max-h-[calc(100svh-8rem)] lg:max-h-[calc(100svh-4rem)] overflow-y-auto border-y shadow-xl"
    >
      <div class="space-y-5 px-4 py-8 sm:px-8">
        <p
          v-if="openItem.description"
          class="text-2xl leading-snug font-semibold tracking-tight break-keep"
        >
          {{ openItem.description }}
        </p>
        <ul class="-mx-3 grid gap-x-2 gap-y-1 md:grid-cols-[repeat(auto-fill,18rem)]">
          <li v-for="(sub, index) in openItem.items" :key="sub.title">
            <!-- 현재 화면을 다시 누르면 라우트가 바뀌지 않으므로 직접 닫음 -->
            <RouterLink
              :to="sub.to"
              :aria-label="sub.title"
              :aria-describedby="sub.description ? `${panelId}-${index}` : undefined"
              class="hover:bg-accent focus-visible:ring-ring flex items-center gap-4 rounded-lg p-3 outline-none focus-visible:ring-2"
              @click="close"
            >
              <span
                v-if="sub.icon"
                class="bg-background flex size-11 shrink-0 items-center justify-center rounded-lg border"
              >
                <component :is="sub.icon" class="size-5" :stroke-width="1.6" />
              </span>
              <span class="grid min-w-0">
                <span :class="isActive(sub.to) ? 'font-bold' : 'font-semibold'">
                  {{ sub.title }}
                </span>
                <span
                  v-if="sub.description"
                  :id="`${panelId}-${index}`"
                  class="text-muted-foreground text-sm break-keep"
                >
                  {{ sub.description }}
                </span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>
