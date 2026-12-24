<script setup lang="ts">
import { ChevronRight, File } from '@lucide/vue'
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import type { SearchNode } from '@/api/search'
import { inheritedValue, NODE_TYPE_LABELS } from '@/lib/exploreTree'
import { nodeTypeIcons } from './nodeTypeIcons'

// 탐색 결과 한 건. 카드를 누르면 상세 정보를 보여 주고, 이름을 누르면 그 항목으로 이동
const props = defineProps<{
  /** 최상위 항목부터 이 항목까지 */
  path: SearchNode[]
  to: RouteLocationRaw
  /** 상세 정보를 보여 주고 있는지 여부 */
  active: boolean
}>()

const emit = defineEmits<{ select: [] }>()

const node = computed(() => props.path.at(-1)!)
// 분류(데이터베이스)와 서비스 유형(mssql, trino)은 빼고 서비스부터 표시
const parents = computed(() =>
  props.path.slice(0, -1).filter(({ type }) => !['Category', 'ServiceType'].includes(type)),
)

const facts = computed(() => {
  const usage = node.value.usagePercentile
  return [
    { label: '도메인', value: inheritedValue(props.path, 'domain') },
    { label: '소유자', value: inheritedValue(props.path, 'owner') },
    // 0번째도 값이 있는 것이므로 '없음'과 구분
    { label: '사용량', value: usage === undefined ? undefined : `${usage}번째 백분위수` },
  ]
})
</script>

<template>
  <li
    class="bg-background hover:border-foreground/30 relative space-y-1 rounded-xl border px-4 py-3"
    :class="active && 'border-foreground hover:border-foreground'"
  >
    <!-- 카드 전체를 덮는 버튼. 이름 링크만 그 위에 둠 -->
    <button
      type="button"
      class="focus-visible:ring-ring/50 absolute inset-0 rounded-xl outline-none focus-visible:ring-3"
      :aria-label="`${node.name} 상세 정보 보기`"
      :aria-pressed="active"
      @click="emit('select')"
    />
    <p
      v-if="parents.length"
      class="text-muted-foreground flex flex-wrap items-center gap-x-1 text-xs"
    >
      <template v-for="(parent, index) in parents" :key="parent.id">
        <ChevronRight v-if="index" class="size-3" aria-hidden="true" />
        <component :is="nodeTypeIcons[parent.type] ?? File" class="size-3" aria-hidden="true" />
        {{ parent.name }}
      </template>
    </p>
    <div class="flex items-center gap-2">
      <component
        :is="nodeTypeIcons[node.type] ?? File"
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <RouterLink :to="to" class="relative min-w-0 font-medium break-words hover:underline">{{
        node.name
      }}</RouterLink>
    </div>
    <p v-if="node.description" class="text-sm">{{ node.description }}</p>
    <p class="text-muted-foreground text-xs">
      {{ NODE_TYPE_LABELS[node.type] ?? node.type
      }}<template v-if="node.children?.length"> · 하위 항목 {{ node.children.length }}개</template>
    </p>
    <dl class="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t pt-2 text-xs">
      <div v-for="{ label, value } in facts" :key="label" class="flex min-w-0 gap-1">
        <dt class="text-muted-foreground shrink-0">{{ label }}</dt>
        <dd class="min-w-0 wrap-anywhere" :class="!value && 'text-muted-foreground'">
          {{ value ?? '없음' }}
        </dd>
      </div>
    </dl>
  </li>
</template>
