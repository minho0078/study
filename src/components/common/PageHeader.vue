<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import type { BreadcrumbEntry } from './types'

// SidebarProvider 안에서 사용 (사이드바 토글 버튼 + 브레드크럼)
// 라우트 기준 브레드크럼은 useBreadcrumbs() 결과를 그대로 넘기면 됨
// 같은 단계 메뉴(siblings)가 2개 이상인 항목은 눌러서 그 목록을 펼치고 다른 메뉴로 이동할 수 있음
const props = defineProps<{
  breadcrumbs: BreadcrumbEntry[]
}>()

const isLast = (index: number) => index === props.breadcrumbs.length - 1
const hasSiblings = (crumb: BreadcrumbEntry) => (crumb.siblings?.length ?? 0) > 1
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
  >
    <div class="flex items-center gap-2 px-4">
      <SidebarTrigger class="-ml-1" />
      <Separator
        orientation="vertical"
        class="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
      />
      <Breadcrumb>
        <BreadcrumbList>
          <template v-for="(crumb, index) in breadcrumbs" :key="index">
            <!-- 마지막 항목 = 현재 페이지 (작은 화면에서는 마지막 항목만 보임) -->
            <BreadcrumbItem :class="{ 'hidden md:block': !isLast(index) }">
              <!-- 같은 단계 메뉴가 있으면 눌러서 목록 펼치기 -->
              <DropdownMenu v-if="hasSiblings(crumb)">
                <DropdownMenuTrigger
                  class="hover:text-foreground data-[state=open]:text-foreground focus-visible:ring-ring/50 flex items-center gap-1 rounded-sm outline-none focus-visible:ring-[3px]"
                  :class="{ 'text-foreground font-normal': isLast(index) }"
                  :aria-current="isLast(index) ? 'page' : undefined"
                >
                  {{ crumb.title }}
                  <ChevronDown class="size-3.5 opacity-60" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" class="min-w-40">
                  <DropdownMenuItem v-for="sibling in crumb.siblings" :key="sibling.title" as-child>
                    <RouterLink
                      :to="sibling.to"
                      :aria-current="sibling.active ? 'true' : undefined"
                      :class="{ 'font-medium': sibling.active }"
                    >
                      <span>{{ sibling.title }}</span>
                      <Check v-if="sibling.active" class="ml-auto" />
                    </RouterLink>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <BreadcrumbPage v-else-if="isLast(index)">{{ crumb.title }}</BreadcrumbPage>
              <!-- 이동할 화면이 있을 때만 링크 -->
              <BreadcrumbLink v-else-if="crumb.to" as-child>
                <RouterLink :to="crumb.to">{{ crumb.title }}</RouterLink>
              </BreadcrumbLink>
              <span v-else>{{ crumb.title }}</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator v-if="!isLast(index)" class="hidden md:block" />
          </template>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
    <!-- 헤더 오른쪽 영역 (버튼 등) -->
    <div v-if="$slots.actions" class="ml-auto flex items-center gap-2 px-4">
      <slot name="actions" />
    </div>
  </header>
</template>
