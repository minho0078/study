<script setup lang="ts" generic="T">
import { computed, ref, watch } from 'vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { useDebounceFn } from '@vueuse/core'
import type { RowSource } from '@/schemas/sales'

export interface VisibleRangeInfo {
  startIndex: number
  endIndex: number
  renderedCount: number
}

const props = withDefaults(
  defineProps<{
    source: RowSource<T>
    rowHeight?: number
    overscan?: number
    debounceMs?: number
    ariaLabel?: string
  }>(),
  {
    rowHeight: 36,
    overscan: 20,
    debounceMs: 150,
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  scroll: []
  visibleChange: [info: VisibleRangeInfo]
}>()

const parentRef = ref<HTMLElement | null>(null)

const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.source.total.value,
    getScrollElement: () => parentRef.value,
    estimateSize: () => props.rowHeight,
    overscan: props.overscan,
  })),
)

const virtualItems = computed(() => virtualizer.value.getVirtualItems())

function loadNow() {
  for (const v of virtualizer.value.getVirtualItems()) {
    props.source.ensure(v.index)
  }
}

const loadVisible = useDebounceFn(loadNow, props.debounceMs)

watch(
  () => {
    const items = virtualItems.value
    const first = items[0]?.index ?? -1
    const last = items.at(-1)?.index ?? -1
    return `${props.source.total.value}:${first}-${last}:${items.length}`
  },
  () => {
    const items = virtualItems.value
    emit('visibleChange', {
      startIndex: items[0]?.index ?? -1,
      endIndex: items.at(-1)?.index ?? -1,
      renderedCount: items.length,
    })
    loadVisible()
  },
  { immediate: true },
)

watch(
  () => props.source,
  () => {
    loadVisible()
  },
)

function scrollToIndex(index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto' }) {
  virtualizer.value.scrollToIndex(index, options)
}

defineExpose({
  scrollToIndex,
  loadVisible: loadNow,
})
</script>

<template>
  <div
    ref="parentRef"
    tabindex="0"
    :aria-label="ariaLabel"
    class="h-[min(600px,70vh)] overflow-auto focus-visible:outline-none"
    @scroll.passive="emit('scroll')"
  >
    <div class="relative w-full" :style="{ height: `${virtualizer.getTotalSize()}px` }">
      <div
        v-for="v in virtualItems"
        :key="String(v.key)"
        class="absolute top-0 left-0 w-full"
        :style="{ height: `${v.size}px`, transform: `translateY(${v.start}px)` }"
      >
        <slot :row="source.getRow(v.index)" :index="v.index" />
      </div>
    </div>
  </div>
</template>
