<script setup lang="ts">
import { ExternalLink } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import type { PermissionRequestDetail } from '@/api/permissionRequests'
import { exploreTargetQuery } from '@/lib/exploreTree'

/** 신청 목록에서 한 건을 펼쳤을 때의 내용. 기본 슬롯에 dt, dd를 더 넣을 수 있음 */
defineProps<{
  request: PermissionRequestDetail
  /** 표에 신청일 열이 없으면 true (넓은 화면에서도 신청일을 표시) */
  showRequestedAt?: boolean
  /** true면 대상 데이터를 눌러 탐색 화면을 새 창으로 열 수 있음 */
  linkTargets?: boolean
}>()
</script>

<template>
  <ul aria-label="대상 데이터" class="divide-y rounded-md border">
    <li
      v-for="target in request.targets"
      :key="target.path.join('/')"
      class="flex justify-between gap-3 px-3 py-2"
    >
      <component
        :is="linkTargets ? RouterLink : 'span'"
        v-bind="
          linkTargets && {
            to: { name: 'search', query: exploreTargetQuery(target) },
            target: '_blank',
            rel: 'noopener',
          }
        "
        class="min-w-0 break-words"
        :class="
          linkTargets &&
          'focus-visible:ring-ring/50 rounded-sm outline-none hover:underline focus-visible:ring-3'
        "
      >
        <span v-if="target.path.length > 1" class="text-muted-foreground">
          {{ target.path.slice(0, -1).join(' / ') }} /
        </span>
        <span class="font-medium">{{ target.path.at(-1) }}</span>
        <template v-if="linkTargets">
          <ExternalLink
            class="text-muted-foreground ml-1 inline size-3.5 align-[-0.125em]"
            aria-hidden="true"
          />
          <span class="sr-only">(새 창에서 열림)</span>
        </template>
      </component>
      <span class="text-muted-foreground shrink-0">{{ target.type }}</span>
    </li>
  </ul>
  <dl class="[&_dt]:text-muted-foreground mt-3 grid grid-cols-[5rem_1fr] gap-y-1 wrap-anywhere">
    <!-- 좁은 화면에서는 표에 없는 항목 -->
    <dt class="md:hidden">사용 기간</dt>
    <dd class="md:hidden">{{ request.startDate }} ~ {{ request.endDate }}</dd>
    <dt :class="!showRequestedAt && 'md:hidden'">신청일</dt>
    <dd :class="!showRequestedAt && 'md:hidden'">{{ request.requestedAt }}</dd>
    <dt>신청 사유</dt>
    <dd class="min-w-0">{{ request.reason }}</dd>
    <dt>신청 번호</dt>
    <dd>{{ request.id }}</dd>
    <slot />
  </dl>
</template>
