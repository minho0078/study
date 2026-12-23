<script setup lang="ts">
import { LogOut, UserRound } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import UserAvatar from './UserAvatar.vue'
import type { SidebarUser } from './types'

// 사용자 드롭다운 메뉴. 사이드바(NavUser)와 GNB(AppGnb)가 같이 사용
// 기본 슬롯에 메뉴를 여는 버튼을 넣음
withDefaults(
  defineProps<{
    user: SidebarUser
    /** 메뉴가 펼쳐지는 방향 */
    side?: 'right' | 'bottom'
    /** false면 메뉴가 열려도 페이지 스크롤을 막지 않음 */
    modal?: boolean
  }>(),
  { side: 'bottom', modal: true },
)

const emit = defineEmits<{
  logout: []
}>()
</script>

<template>
  <DropdownMenu :modal="modal">
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuContent
      class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
      :side="side"
      align="end"
      :side-offset="4"
    >
      <DropdownMenuLabel class="p-0 font-normal">
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <UserAvatar :name="user.name" :src="user.avatar" />
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-semibold">{{ user.name }}</span>
            <span class="truncate text-xs">{{ user.email }}</span>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem as-child>
        <RouterLink :to="{ name: 'mypage' }">
          <UserRound />
          마이페이지
        </RouterLink>
      </DropdownMenuItem>
      <DropdownMenuItem @select="emit('logout')">
        <LogOut />
        로그아웃
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
