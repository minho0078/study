<script setup lang="ts">
import { ChevronDown, ChevronsUpDown, Search } from '@lucide/vue'
import { onClickOutside, useEventListener } from '@vueuse/core'
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { Button } from '@/components/ui/button'
import NavUserMenu from './NavUserMenu.vue'
import UserAvatar from './UserAvatar.vue'
import type { NavItem, SidebarUser } from './types'
import { useRouteActive } from './utils'

// 화면 상단 전역 메뉴(GNB). 하위 메뉴(items)가 있으면 눌러서 화면 너비의 메가메뉴를 펼침
const props = defineProps<{
  /** 왼쪽 로고 영역에 표시할 서비스 이름 */
  title: string
  /** 로고를 눌렀을 때 이동할 라우트 */
  homeTo: RouteLocationRaw
  items: NavItem[]
  /** 오른쪽 끝에 표시할 사용자 (없으면 표시하지 않음) */
  user?: SidebarUser
}>()

const emit = defineEmits<{
  search: [keyword: string]
  logout: []
}>()

defineSlots<{
  /** 서비스 이름 왼쪽의 로고 */
  logo?: () => unknown
  /** 메가메뉴 오른쪽 영역 (넓은 화면에서만 표시) */
  aside?: () => unknown
}>()

const { route, isActive } = useRouteActive()

const hasActiveChild = (item: NavItem) => !!item.items?.some((sub) => isActive(sub.to))

const header = useTemplateRef('header')
const searchInput = useTemplateRef('searchInput')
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

const keyword = ref('')

function submitSearch() {
  const q = keyword.value.trim()
  if (!q) return
  emit('search', q)
  keyword.value = ''
  searchInput.value?.blur()
}

// Ctrl(⌘)+K: 상단 검색창으로 초점 이동 (좁은 화면에서는 검색창이 없으므로 무시)
useEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
  if (!searchInput.value?.offsetParent) return
  event.preventDefault()
  searchInput.value.focus()
})
</script>

<template>
  <header
    ref="header"
    class="bg-background sticky top-0 z-40 h-16 shrink-0 border-b"
    @focusout="onFocusout"
    @keydown.esc="onEscape"
  >
    <div class="flex h-full items-center gap-3 px-4 sm:gap-8 sm:px-8">
      <RouterLink
        :to="homeTo"
        class="flex items-center gap-2.5 text-lg font-bold tracking-tight"
        @click="close"
      >
        <slot name="logo" />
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

      <div class="ml-auto flex items-center gap-2">
        <form
          role="search"
          aria-label="상단 검색"
          class="focus-within:border-foreground hidden h-10 w-64 items-center gap-2 rounded-lg border px-3 lg:flex"
          @submit.prevent="submitSearch"
        >
          <Search class="text-muted-foreground size-4 shrink-0" />
          <input
            ref="searchInput"
            v-model="keyword"
            type="search"
            aria-label="데이터 검색"
            placeholder="데이터 검색"
            class="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
            @focus="close"
          />
          <kbd class="text-muted-foreground font-sans text-xs">Ctrl K</kbd>
        </form>

        <NavUserMenu v-if="user" :user="user" :modal="false" @logout="emit('logout')">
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
      </div>
    </div>

    <div
      v-if="openItem"
      :id="panelId"
      class="bg-background absolute inset-x-0 top-full flex max-h-[calc(100svh-4rem)] overflow-y-auto border-y shadow-xl"
    >
      <div class="min-w-0 flex-1 space-y-5 px-4 py-8 sm:px-8">
        <p
          v-if="openItem.description"
          class="text-2xl leading-snug font-semibold tracking-tight break-keep"
        >
          {{ openItem.description }}
        </p>
        <ul class="-mx-3 grid gap-x-5 gap-y-1 md:grid-cols-2">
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
      <aside v-if="$slots.aside" class="bg-muted hidden w-104 shrink-0 px-8 py-6 lg:block">
        <slot name="aside" />
      </aside>
    </div>
  </header>
</template>
