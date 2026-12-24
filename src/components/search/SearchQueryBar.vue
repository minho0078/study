<script setup lang="ts">
import { Funnel, X } from '@lucide/vue'
import { computed } from 'vue'
import type { SearchNode } from '@/api/search'
import { Button } from '@/components/ui/button'
import { ASSET_TYPE_LABELS, ASSET_TYPES, NODE_TYPE_LABELS, type AssetType } from '@/lib/exploreTree'
import { SEARCH_FILTERS, type SearchFilterKey, type SearchFilters } from '@/lib/searchFilters'
import SearchFilterMenu from './SearchFilterMenu.vue'

// 탐색 화면 상단의 조건 메뉴(데이터 자산들, 소유자들 등)와, 지금 적용된 조건을 모아 보여 주는 '쿼리'
const props = defineProps<{
  /** 최상위 항목부터 선택한 항목까지 (선택이 없으면 빈 배열) */
  path: SearchNode[]
  /** 유형별로 고를 수 있는 데이터 수 */
  typeCounts: Record<AssetType, number>
  /** 조건별로 고를 수 있는 값과 데이터 수 */
  filterOptions: Record<SearchFilterKey, { value: string; label: string; count: number }[]>
}>()

const types = defineModel<AssetType[]>('types', { required: true })
const filters = defineModel<SearchFilters>('filters', { required: true })

const emit = defineEmits<{
  /** 위치 조건을 지웠을 때. 남는 위치 (없으면 undefined) */
  selectNode: [node: SearchNode | undefined]
  clear: []
}>()

const typeOptions = computed(() =>
  ASSET_TYPES.map((type) => ({
    value: type,
    label: ASSET_TYPE_LABELS[type],
    count: props.typeCounts[type],
  })),
)

const setFilter = (key: SearchFilterKey, values: string[]) =>
  (filters.value = { ...filters.value, [key]: values })

const conditions = computed(() => [
  // 하위 위치는 상위 위치 안에 있으므로, 지우면 그 아래 위치도 함께 지워짐
  ...props.path.map((node, index) => ({
    key: node.id,
    label: NODE_TYPE_LABELS[node.type] ?? node.type,
    value: node.name,
    remove: () => emit('selectNode', props.path[index - 1]),
  })),
  ...types.value.map((type) => ({
    key: `type:${type}`,
    label: '유형',
    value: ASSET_TYPE_LABELS[type],
    remove: () => (types.value = types.value.filter((item) => item !== type)),
  })),
  ...SEARCH_FILTERS.flatMap(({ key, label }) =>
    filters.value[key].map((value) => ({
      key: `${key}:${value}`,
      label,
      value,
      remove: () =>
        setFilter(
          key,
          filters.value[key].filter((item) => item !== value),
        ),
    })),
  ),
])
</script>

<template>
  <section aria-label="탐색 조건" class="bg-background rounded-xl border px-3 py-2">
    <div class="-ml-1 flex flex-wrap gap-x-1">
      <SearchFilterMenu v-model="types" label="데이터 자산들" :options="typeOptions" />
      <SearchFilterMenu
        v-for="filter in SEARCH_FILTERS"
        :key="filter.key"
        :model-value="filters[filter.key]"
        :label="filter.menuLabel"
        :options="filterOptions[filter.key]"
        @update:model-value="(values) => setFilter(filter.key, values)"
      />
    </div>

    <div class="mt-1 flex items-start gap-3 border-t pt-2">
      <span class="flex h-7 shrink-0 items-center gap-1.5 text-sm font-medium">
        <Funnel class="size-3.5" aria-hidden="true" />
        쿼리
      </span>
      <ul v-if="conditions.length" aria-label="쿼리" class="flex min-w-0 flex-1 flex-wrap gap-1.5">
        <li
          v-for="condition in conditions"
          :key="condition.key"
          class="bg-muted flex h-7 max-w-full items-center gap-1 rounded-md border pr-0.5 pl-2 text-xs"
        >
          <span class="text-muted-foreground shrink-0">{{ condition.label }}</span>
          <span class="truncate font-medium" :title="condition.value">{{ condition.value }}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            :aria-label="`${condition.label} ${condition.value} 지우기`"
            @click="condition.remove()"
          >
            <X />
          </Button>
        </li>
      </ul>
      <p v-else class="text-muted-foreground flex h-7 items-center text-sm">
        선택한 조건이 없습니다.
      </p>
      <Button v-if="conditions.length" variant="link" size="xs" class="h-7" @click="emit('clear')"
        >모두 지우기</Button
      >
    </div>
  </section>
</template>
