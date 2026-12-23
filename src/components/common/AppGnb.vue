<script setup lang="ts">
import { ChevronDown, ChevronsUpDown } from '@lucide/vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import NavUserMenu from './NavUserMenu.vue'
import UserAvatar from './UserAvatar.vue'
import type { NavItem, SidebarUser } from './types'
import { useRouteActive } from './utils'

// 화면 상단 전역 메뉴(GNB). 하위 메뉴(items)가 있으면 눌러서 펼침
defineProps<{
  /** 왼쪽 로고 영역에 표시할 서비스 이름 */
  title: string
  /** 로고를 눌렀을 때 이동할 라우트 */
  homeTo: RouteLocationRaw
  items: NavItem[]
  /** 오른쪽 끝에 표시할 사용자 (없으면 표시하지 않음) */
  user?: SidebarUser
}>()

const emit = defineEmits<{
  logout: []
}>()

const { isActive } = useRouteActive()

const hasActiveChild = (item: NavItem) => !!item.items?.some((sub) => isActive(sub.to))
</script>

<template>
  <header
    class="bg-background sticky top-0 z-40 flex h-14 shrink-0 items-center gap-6 border-b px-6"
  >
    <RouterLink :to="homeTo" class="font-semibold">{{ title }}</RouterLink>

    <nav aria-label="주 메뉴" class="flex items-center gap-1">
      <template v-for="item in items" :key="item.title">
        <!-- modal=false: 메뉴가 열려도 페이지 스크롤을 막지 않음 -->
        <DropdownMenu v-if="item.items?.length" :modal="false">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="{ 'font-semibold': hasActiveChild(item) }">
              <component :is="item.icon" v-if="item.icon" />
              {{ item.title }}
              <ChevronDown class="opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="min-w-40">
            <DropdownMenuItem v-for="sub in item.items" :key="sub.title" as-child>
              <RouterLink :to="sub.to" :class="{ 'font-semibold': isActive(sub.to) }">
                {{ sub.title }}
              </RouterLink>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          v-else-if="item.to"
          as-child
          variant="ghost"
          :class="{ 'font-semibold': isActive(item.to) }"
        >
          <RouterLink :to="item.to">
            <component :is="item.icon" v-if="item.icon" />
            {{ item.title }}
          </RouterLink>
        </Button>
      </template>
    </nav>

    <div v-if="user" class="ml-auto">
      <NavUserMenu :user="user" :modal="false" @logout="emit('logout')">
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
  </header>
</template>
