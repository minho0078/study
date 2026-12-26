<script setup lang="ts">
import { ChevronRight, File } from '@lucide/vue'
import { computed } from 'vue'
import type { SearchNode } from '@/api/search'
import { NODE_TYPE_LABELS, shownParents } from '@/lib/exploreTree'
import { nodeTypeIcons } from './nodeTypeIcons'
import { RESULT_FACT_COLUMNS, RESULT_FACTS } from './resultFacts'

// 탐색 결과 한 건. 카드를 누르면 상세 정보를 보여 줌
const props = defineProps<{
  /** 최상위 항목부터 이 항목까지 */
  path: SearchNode[]
  /** 상세 정보를 보여 주고 있는지 여부 */
  active: boolean
}>()

const emit = defineEmits<{ select: [] }>()

const node = computed(() => props.path.at(-1)!)
const parents = computed(() => shownParents(props.path))

// 경로가 길면 맨 앞(서비스)과 맨 뒤(바로 위 항목)는 남기고 가운데부터 줄임
const pathParts = computed(() => {
  const all = parents.value
  return [
    { key: 'first', nodes: all.slice(0, 1), class: 'min-w-0' },
    { key: 'middle', nodes: all.slice(1, -1), class: 'min-w-5 shrink-9999' },
    { key: 'last', nodes: all.slice(1).slice(-1), class: 'min-w-0' },
  ].filter(({ nodes }) => nodes.length)
})

const facts = computed(() =>
  RESULT_FACTS.map(({ label, icon, value }) => ({ label, icon, value: value(props.path) })),
)
</script>

<template>
  <!-- 화면이 아니라 목록의 너비에 맞춰 배치. 넓으면 도메인·소유자·사용량을 오른쪽에 두고, 좁으면 아래 줄에 둠 -->
  <li
    class="bg-background @container relative rounded-xl border px-4 py-2.5"
    :class="active ? 'border-foreground' : 'hover:border-foreground/30'"
  >
    <!-- 카드 전체를 덮는 버튼. 경로가 줄어 보일 수 있으므로 마우스를 올리면 전체 경로를 표시 -->
    <button
      type="button"
      class="focus-visible:ring-ring/50 absolute inset-0 rounded-xl outline-none focus-visible:ring-3"
      :aria-label="`${node.name} 상세 정보 보기`"
      :aria-pressed="active"
      :title="parents.map(({ name }) => name).join(' / ')"
      @click="emit('select')"
    />
    <div class="flex flex-col gap-y-1.5 @2xl:items-center" :class="RESULT_FACT_COLUMNS">
      <div class="min-w-0 space-y-1">
        <div class="flex items-center gap-2">
          <component
            :is="nodeTypeIcons[node.type] ?? File"
            class="size-4 shrink-0"
            aria-hidden="true"
          />
          <span class="sr-only">{{ NODE_TYPE_LABELS[node.type] ?? node.type }}</span>
          <h2 class="max-w-[70%] shrink-0 font-medium break-words">{{ node.name }}</h2>
          <p v-if="node.description" class="text-muted-foreground min-w-0 truncate text-sm">
            {{ node.description }}
          </p>
        </div>
        <p v-if="parents.length" class="text-muted-foreground flex items-center gap-1 text-xs">
          <template v-for="(part, partIndex) in pathParts" :key="part.key">
            <ChevronRight v-if="partIndex" class="size-3 shrink-0" aria-hidden="true" />
            <span class="truncate" :class="part.class">
              <template v-for="(parent, index) in part.nodes" :key="parent.id">
                <ChevronRight v-if="index" class="mx-1 inline size-3" aria-hidden="true" />
                <component
                  :is="nodeTypeIcons[parent.type] ?? File"
                  class="mr-1 inline size-3 align-[-0.125em]"
                  aria-hidden="true"
                />{{ parent.name }}
              </template>
            </span>
          </template>
        </p>
      </div>
      <dl class="flex flex-wrap gap-x-4 gap-y-1 text-xs @2xl:contents">
        <div v-for="{ label, icon, value } in facts" :key="label" class="flex min-w-0 gap-1">
          <dt class="text-muted-foreground shrink-0 @2xl:sr-only">
            <component :is="icon" class="mt-px size-3.5" aria-hidden="true" />
            <span class="sr-only">{{ label }}</span>
          </dt>
          <dd class="min-w-0 wrap-anywhere" :class="!value && 'text-muted-foreground'">
            {{ value ?? '없음' }}
          </dd>
        </div>
      </dl>
    </div>
  </li>
</template>
