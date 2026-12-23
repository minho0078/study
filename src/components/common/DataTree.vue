<script setup lang="ts">
import { Check, ChevronRight, File, Folder } from '@lucide/vue'
import { TreeItem, TreeRoot } from 'reka-ui'
import { computed, ref, watch } from 'vue'
import type { SearchNode } from '@/api/search'

// 데이터를 고르는 트리. 이름은 aria-label 또는 aria-labelledby 로 지정
// 방향키로 이동·펼치기, Enter로 선택 (reka-ui Tree 기본 동작)
const props = defineProps<{
  items: SearchNode[]
  /** 선택된 항목마다 최상위 항목부터 그 항목까지의 경로 */
  selectedPaths: SearchNode[][]
  /** 처음에 펼쳐 둘 항목의 id (없으면 최상위 항목만 펼침) */
  defaultExpanded?: string[]
  /** 여러 개를 체크해서 선택. 화살표를 눌러야만 펼치고, 나머지 영역은 체크만 함 */
  multiple?: boolean
}>()

const emit = defineEmits<{
  /** 항목을 눌렀을 때 (multiple이면 이미 선택된 항목일 수도 있음) */
  select: [node: SearchNode]
}>()

const expanded = ref<string[]>([])

const selectedNodes = computed(() => props.selectedPaths.map((path) => path.at(-1)!))
const parentIds = (paths: SearchNode[][]) =>
  paths.flatMap((path) => path.slice(0, -1).map((node) => node.id))

// 항목이 바뀌면 처음 상태로 펼침 (선택된 항목은 계속 보이게 함)
watch(
  () => props.items,
  (items) => {
    const initial = props.defaultExpanded ?? items.map((item) => item.id)
    expanded.value = [...new Set([...initial, ...parentIds(props.selectedPaths)])]
  },
  { immediate: true },
)

// 새로고침·브레드크럼 등으로 새로 선택된 항목은 상위 항목을 펼쳐 보이게 함
watch(
  () => props.selectedPaths,
  (paths, before) => {
    const old = new Set(before.map((path) => path.at(-1)?.id))
    const added = paths.filter((path) => !old.has(path.at(-1)?.id))
    if (added.length) expanded.value = [...new Set([...expanded.value, ...parentIds(added)])]
  },
)

// reka-ui는 클릭 한 번에 선택과 펼치기를 함께 하므로, multiple이면 누른 위치에 따라 하나만 하게 함
type TreeEvent = CustomEvent<{ originalEvent: Event }>
function isArrowClick(event: TreeEvent) {
  const target = event.detail.originalEvent.target
  return target instanceof Element && !!target.closest('[data-tree-arrow]')
}

function onSelect(event: TreeEvent, node: SearchNode) {
  // 선택 상태는 selectedPaths만 따르도록 reka-ui가 직접 바꾸지 않게 함
  if (props.multiple) event.preventDefault()
  if (props.multiple && node.children && isArrowClick(event)) return
  emit('select', node)
}

function onToggle(event: TreeEvent) {
  // 방향키로 펼치는 것은 그대로 둠
  if (!props.multiple || event.detail.originalEvent.type !== 'click') return
  if (!isArrowClick(event)) event.preventDefault()
}
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    v-model:expanded="expanded"
    :items="items"
    :get-key="(node) => node.id"
    :multiple="multiple"
    :model-value="multiple ? selectedNodes : selectedNodes[0]"
    :selection-behavior="multiple ? 'toggle' : 'replace'"
    class="flex flex-col gap-0.5 text-sm"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-slot="{ isExpanded, isSelected }"
      v-bind="item.bind"
      :title="item.value.name"
      class="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex h-8 cursor-pointer items-center gap-1.5 rounded-md pr-2 outline-none select-none focus-visible:ring-2 data-[selected]:font-medium"
      :class="
        !multiple &&
        'data-[selected]:bg-sidebar-active data-[selected]:text-sidebar-active-foreground'
      "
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
      <span
        v-if="multiple"
        class="flex size-4 shrink-0 items-center justify-center rounded-[4px] border"
        :class="isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-input'"
      >
        <Check v-if="isSelected" class="size-3" />
      </span>
      <component :is="item.hasChildren ? Folder : File" class="size-4 shrink-0" />
      <span class="truncate">{{ item.value.name }}</span>
    </TreeItem>
  </TreeRoot>
</template>
