<script setup lang="ts">
import { RouterLink } from 'vue-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import type { BreadcrumbEntry } from './types'

// SidebarProvider 안에서 사용 (사이드바 토글 버튼 + 브레드크럼)
// 라우트 기준 브레드크럼은 useBreadcrumbs() 결과를 그대로 넘기면 됨
defineProps<{
  breadcrumbs: BreadcrumbEntry[]
}>()
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
  >
    <div class="flex items-center gap-2 px-4">
      <SidebarTrigger class="-ml-1" />
      <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
      <Breadcrumb>
        <BreadcrumbList>
          <template v-for="(crumb, index) in breadcrumbs" :key="index">
            <!-- 마지막 항목 = 현재 페이지 (aria-current="page") -->
            <BreadcrumbItem v-if="index === breadcrumbs.length - 1">
              <BreadcrumbPage>{{ crumb.title }}</BreadcrumbPage>
            </BreadcrumbItem>
            <template v-else>
              <BreadcrumbItem class="hidden md:block">
                <!-- 이동할 화면이 있을 때만 링크 -->
                <BreadcrumbLink v-if="crumb.to" as-child>
                  <RouterLink :to="crumb.to">{{ crumb.title }}</RouterLink>
                </BreadcrumbLink>
                <span v-else>{{ crumb.title }}</span>
              </BreadcrumbItem>
              <BreadcrumbSeparator class="hidden md:block" />
            </template>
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
