<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'
import { computed } from 'vue'
import { TableHead } from '@/components/ui/table'
import type { SortDirection } from './types'

/** 누르면 정렬 방향이 바뀌는 표 제목. direction이 없으면 이 열로 정렬하지 않은 상태 */
const props = defineProps<{ direction?: SortDirection; align?: 'left' | 'right' }>()
const emit = defineEmits<{ sort: [direction: SortDirection] }>()

const icon = computed(() => {
  if (!props.direction) return ArrowUpDown
  return props.direction === 'ascending' ? ArrowUp : ArrowDown
})
</script>

<template>
  <TableHead class="p-0" :aria-sort="direction ?? 'none'">
    <button
      type="button"
      class="focus-visible:ring-ring/50 flex h-10 w-full cursor-pointer items-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-inset"
      :class="align === 'right' ? 'justify-end pr-6' : 'px-2'"
      @click="emit('sort', direction === 'ascending' ? 'descending' : 'ascending')"
    >
      <slot />
      <component
        :is="icon"
        aria-hidden="true"
        class="size-3.5"
        :class="{ 'text-muted-foreground': !direction }"
      />
    </button>
  </TableHead>
</template>
