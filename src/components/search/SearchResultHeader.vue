<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'
import { nextSearchSort, type SearchSort, type SearchSortKey } from '@/lib/searchSort'
import { RESULT_FACT_COLUMNS, RESULT_FACTS } from './resultFacts'

// 결과 목록 맨 위의 제목 줄. 누를 때마다 정렬 방향이 바뀌고, 세 번째에는 기본 순서로 돌아감
const model = defineModel<SearchSort>({ required: true })

/** 열마다 들어가는 정렬 버튼. 첫 번째 열에는 이름과 경로가 함께 있어 둘 다 정렬할 수 있음 */
const COLUMNS: { key: SearchSortKey; label: string }[][] = [
  [
    { key: 'name', label: '이름' },
    { key: 'group', label: '그룹' },
  ],
  ...RESULT_FACTS.map((fact) => [fact]),
]

const stateOf = (key: SearchSortKey) => {
  if (!model.value.startsWith(key)) return { icon: ArrowUpDown, label: '' }
  return model.value.endsWith('asc')
    ? { icon: ArrowUp, label: ', 오름차순' }
    : { icon: ArrowDown, label: ', 내림차순' }
}
</script>

<template>
  <!-- 항목(SearchResultCard)과 안쪽 너비가 같아야 같은 기준에서 바뀌고 열이 맞음 -->
  <div class="@container border-x border-transparent px-4 pb-1">
    <div
      role="group"
      aria-label="정렬"
      class="text-muted-foreground flex flex-wrap gap-x-3 text-xs"
      :class="RESULT_FACT_COLUMNS"
    >
      <div v-for="(buttons, index) in COLUMNS" :key="index" class="contents gap-x-4 @2xl:flex">
        <button
          v-for="{ key, label } in buttons"
          :key="key"
          type="button"
          class="hover:text-foreground focus-visible:ring-ring/50 flex h-7 w-fit cursor-pointer items-center gap-1 rounded-sm outline-none focus-visible:ring-3"
          :class="model.startsWith(key) && 'text-foreground font-medium'"
          :aria-label="`${label} 정렬${stateOf(key).label}`"
          @click="model = nextSearchSort(key, model)"
        >
          {{ label }}
          <component :is="stateOf(key).icon" class="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</template>
