<script setup lang="ts">
import { ChevronRight, File, Folder } from '@lucide/vue'
import { TreeItem, TreeRoot } from 'reka-ui'
import { ref, watch } from 'vue'
import type { SearchNode } from '@/api/search'

// 데이터를 하나 고르는 트리. 이름은 aria-label 또는 aria-labelledby 로 지정
// 방향키로 이동·펼치기, Enter로 선택 (reka-ui Tree 기본 동작)
const props = defineProps<{
  items: SearchNode[]
  /** 최상위 항목부터 선택된 항목까지 (선택이 없으면 빈 배열) */
  selectedPath: SearchNode[]
  /** 처음에 펼쳐 둘 항목의 id (없으면 최상위 항목만 펼침) */
  defaultExpanded?: string[]
  /** true면 화살표를 눌러야만 펼치고, 나머지 영역은 선택만 함 */
  toggleByArrow?: boolean
}>()

const emit = defineEmits<{
  select: [node: SearchNode]
}>()

const expanded = ref<string[]>([])

const parentIds = (path: SearchNode[]) => path.slice(0, -1).map((node) => node.id)

// 항목이 바뀌면 처음 상태로 펼침 (선택된 항목은 계속 보이게 함)
watch(
  () => props.items,
  (items) => {
    const initial = props.defaultExpanded ?? items.map((item) => item.id)
    expanded.value = [...new Set([...initial, ...parentIds(props.selectedPath)])]
  },
  { immediate: true },
)

// 새로고침·브레드크럼 등으로 선택이 바뀌면 상위 항목을 펼쳐 선택된 항목이 보이게 함
watch(
  () => props.selectedPath,
  (path) => {
    expanded.value = [...new Set([...expanded.value, ...parentIds(path)])]
  },
  { immediate: true },
)

// reka-ui는 클릭 한 번에 선택과 펼치기를 함께 하므로, toggleByArrow면 누른 위치에 따라 하나만 하게 함
type TreeEvent = CustomEvent<{ originalEvent: Event }>
function isArrowClick(event: TreeEvent) {
  const target = event.detail.originalEvent.target
  return target instanceof Element && !!target.closest('[data-tree-arrow]')
}

function onSelect(event: TreeEvent, node: SearchNode) {
  if (props.toggleByArrow && node.children && isArrowClick(event)) event.preventDefault()
  else emit('select', node)
}

function onToggle(event: TreeEvent) {
  // 방향키로 펼치는 것은 그대로 둠
  if (!props.toggleByArrow || event.detail.originalEvent.type !== 'click') return
  if (!isArrowClick(event)) event.preventDefault()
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
      @select="(event) => onSelect(event as TreeEvent, item.value)"
      @toggle="(event) => onToggle(event as TreeEvent)"
    >
      <!-- 화살표 주변까지 눌리도록 여백을 포함 -->
      <span data-tree-arrow class="-my-2 -ml-1 shrink-0 py-2 pl-1">
        <ChevronRight
          class="size-4 transition-transform"
          :class="{ 'rotate-90': isExpanded, invisible: !item.hasChildren }"
        />
      </span>
      <component :is="item.hasChildren ? Folder : File" class="size-4 shrink-0" />
      <span class="truncate">{{ item.value.name }}</span>
    </TreeItem>
  </TreeRoot>
</template>
