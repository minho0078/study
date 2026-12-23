<script setup lang="ts">
import { ChevronRight, File, Folder } from '@lucide/vue'
import { TreeItem, TreeRoot } from 'reka-ui'
import { ref, watch } from 'vue'
import type { SearchNode } from '@/api/search'
import { useSidebar } from '@/components/ui/sidebar'

// 검색 결과 트리. SidebarProvider 안에서 사용
// 방향키로 이동·펼치기, Enter로 선택 (reka-ui Tree 기본 동작)
const props = defineProps<{
  items: SearchNode[]
  /** 최상위 항목부터 선택된 항목까지 (선택이 없으면 빈 배열) */
  selectedPath: SearchNode[]
}>()

const emit = defineEmits<{
  select: [node: SearchNode]
}>()

const { isMobile, setOpenMobile } = useSidebar()

const expanded = ref<string[]>([])

// 검색 결과가 바뀌면 최상위 항목만 펼친 상태로 시작
watch(
  () => props.items,
  (items) => {
    expanded.value = items.map((item) => item.id)
  },
  { immediate: true },
)

// 새로고침·브레드크럼 등으로 선택이 바뀌면 상위 항목을 펼쳐 선택된 항목이 보이게 함
watch(
  () => props.selectedPath,
  (path) => {
    const parents = path.slice(0, -1).map((node) => node.id)
    expanded.value = [...new Set([...expanded.value, ...parents])]
  },
  { immediate: true },
)

function onSelect(node: SearchNode) {
  emit('select', node)
  // 모바일에서는 더 펼칠 하위 항목이 없을 때만 시트를 닫아 본문이 보이게 함
  if (isMobile.value && !node.children?.length) setOpenMobile(false)
}
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    v-model:expanded="expanded"
    :items="items"
    :get-key="(node) => node.id"
    :model-value="selectedPath.at(-1)"
    selection-behavior="replace"
    aria-label="에스테이트 탐색 트리"
    class="flex flex-col gap-0.5 text-sm"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-slot="{ isExpanded }"
      v-bind="item.bind"
      :title="item.value.name"
      class="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring data-[selected]:bg-sidebar-active data-[selected]:text-sidebar-active-foreground flex h-8 cursor-pointer items-center gap-1.5 rounded-md pr-2 outline-none select-none focus-visible:ring-2 data-[selected]:font-medium"
      :style="{ paddingLeft: `${(item.level - 1) * 0.875 + 0.25}rem` }"
      @select="onSelect(item.value)"
    >
      <ChevronRight
        class="size-4 shrink-0 transition-transform"
        :class="{ 'rotate-90': isExpanded, invisible: !item.hasChildren }"
      />
      <component :is="item.hasChildren ? Folder : File" class="size-4 shrink-0" />
      <span class="truncate">{{ item.value.name }}</span>
    </TreeItem>
  </TreeRoot>
</template>
