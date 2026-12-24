<script setup lang="ts">
import { LogOut, Moon, UserRound } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { UserAvatar } from '@/components/common'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useDarkMode } from '@/composables/useDarkMode'
import type { GnbUser } from './types'

// GNB의 사용자 드롭다운 메뉴. 기본 슬롯에 메뉴를 여는 버튼을 넣음
defineProps<{
  user: GnbUser
}>()

const emit = defineEmits<{
  logout: []
}>()

const isDark = useDarkMode()
</script>

<template>
  <!-- 메뉴가 열려도 페이지 스크롤을 막지 않음 -->
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuContent
      class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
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
      <!-- 바뀐 화면을 바로 볼 수 있도록 눌러도 메뉴를 닫지 않음 -->
      <DropdownMenuCheckboxItem v-model="isDark" class="pr-2" @select.prevent>
        <Moon />
        다크 모드
        <span
          aria-hidden="true"
          class="ml-auto flex h-5 w-9 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none"
          :class="isDark ? 'bg-primary' : 'bg-foreground/20'"
        >
          <span
            class="bg-background size-4 rounded-full shadow-xs transition-transform motion-reduce:transition-none"
            :class="isDark && 'translate-x-4'"
          />
        </span>
        <!-- 스위치로 상태를 보여 주므로 기본 체크 표시는 뺌 -->
        <template #indicator-icon><span /></template>
      </DropdownMenuCheckboxItem>
      <DropdownMenuItem @select="emit('logout')">
        <LogOut />
        로그아웃
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
