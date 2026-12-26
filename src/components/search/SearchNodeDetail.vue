<script setup lang="ts">
import { File } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import type { SearchNode } from '@/api/search'
import {
  ASSET_TYPE_LABELS,
  ASSET_TYPES,
  descendantPaths,
  NODE_TYPE_LABELS,
} from '@/lib/exploreTree'
import { nodeTypeIcons } from './nodeTypeIcons'

// 탐색 결과에서 고른 항목의 상세 정보
// TODO: 상세 API가 준비되면 소유자·계보·데이터 품질 등을 추가
const props = defineProps<{
  /** 최상위 항목부터 이 항목까지 */
  path: SearchNode[]
  nodeRoute: (node: SearchNode) => RouteLocationRaw
}>()

const node = computed(() => props.path.at(-1)!)
const children = computed(() => node.value.children ?? [])
const typeLabel = (type: string) => NODE_TYPE_LABELS[type] ?? type

const summary = computed(() => {
  const descendants = descendantPaths(children.value).map((path) => path.at(-1)!)
  const parents = props.path.slice(0, -1).map((parent) => parent.name)
  return [
    { label: '유형', value: typeLabel(node.value.type) },
    { label: '위치', value: parents.join(' / ') || '최상위' },
    ...ASSET_TYPES.map((type) => ({
      label: `${ASSET_TYPE_LABELS[type]} 수`,
      count: descendants.filter((item) => item.type === type).length,
    }))
      .filter(({ count }) => count)
      .map(({ label, count }) => ({ label, value: count.toLocaleString() })),
  ]
})
</script>

<template>
  <div class="divide-y text-sm">
    <div class="flex items-center gap-2 px-4 py-3 pr-12">
      <component
        :is="nodeTypeIcons[node.type] ?? File"
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <h3 class="min-w-0 font-semibold break-words">{{ node.name }}</h3>
    </div>

    <section class="space-y-1.5 px-4 py-3">
      <h4 class="font-medium">설명</h4>
      <p :class="!node.description && 'text-muted-foreground'">
        {{ node.description || '설명이 없습니다.' }}
      </p>
    </section>

    <section class="space-y-1.5 px-4 py-3">
      <h4 class="font-medium">개요</h4>
      <dl class="grid grid-cols-[6.5rem_1fr] gap-y-1.5">
        <template v-for="item in summary" :key="item.label">
          <dt class="text-muted-foreground">{{ item.label }}</dt>
          <dd class="min-w-0 break-words">{{ item.value }}</dd>
        </template>
      </dl>
    </section>

    <section class="space-y-1.5 px-4 py-3">
      <h4 class="font-medium">
        {{ node.type === 'Table' ? '스키마' : '하위 항목' }}
        <span class="text-muted-foreground font-normal">{{ children.length }}</span>
      </h4>
      <ul v-if="children.length" class="space-y-1.5">
        <li v-for="child in children" :key="child.id" class="flex items-start gap-2">
          <component
            :is="nodeTypeIcons[child.type] ?? File"
            class="text-muted-foreground mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div class="min-w-0">
            <!-- 열은 이동하지 않고 이름만 표시 -->
            <p v-if="child.type === 'Column'" class="break-words">{{ child.name }}</p>
            <RouterLink v-else :to="nodeRoute(child)" class="break-words hover:underline">{{
              child.name
            }}</RouterLink>
            <p v-if="child.description" class="text-muted-foreground text-xs">
              {{ child.description }}
            </p>
          </div>
        </li>
      </ul>
      <p v-else class="text-muted-foreground">
        {{ node.type === 'Table' ? '등록된 열이 없습니다.' : '하위 항목이 없습니다.' }}
      </p>
    </section>
  </div>
</template>
