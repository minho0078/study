<script setup lang="ts">
import { Check, ChevronRight, File, Folder } from '@lucide/vue'
import { TreeItem, TreeRoot } from 'reka-ui'
import { computed, ref, watch, type Component } from 'vue'
import type { SearchNode } from '@/api/search'
import type { TreeItemStatus } from './types'

// 데이터를 고르는 트리. 이름은 aria-label 또는 aria-labelledby 로 지정
// 방향키로 이동·펼치기, Enter로 선택 (reka-ui Tree 기본 동작)
const props = defineProps<{
  items: SearchNode[]
  /** 선택된 항목마다 최상위 항목부터 그 항목까지의 경로 */
  selectedPaths: SearchNode[][]
  /** 처음에 펼쳐 둘 항목의 id (없으면 최상위 항목만 펼침) */
  defaultExpanded?: string[]
  /** 항목이 바뀌어도 펼치거나 접어 둔 상태를 유지 (새로 생긴 최상위 항목만 펼침) */
  keepExpanded?: boolean
  /** 여러 개를 체크해서 선택. 체크박스를 눌러야만 체크되고, 줄의 나머지 영역은 펼치고 접기만 함 */
  multiple?: boolean
  /** 항목 id별 상태 배지와 선택 가능 여부 */
  itemStatus?: Map<string, TreeItemStatus>
  /** 항목 유형(type)별 아이콘 (없으면 폴더·파일 아이콘) */
  typeIcons?: Record<string, Component>
  /** 항목 id별로 오른쪽 끝에 표시할 개수 */
  counts?: Map<string, number>
}>()

const emit = defineEmits<{
  /** 항목을 눌렀을 때 (multiple이면 이미 선택된 항목일 수도 있음) */
  select: [node: SearchNode]
}>()

const expanded = ref<string[]>([])

const selectedNodes = computed(() => props.selectedPaths.map((path) => path.at(-1)!))
const selectedIds = computed(() => new Set(selectedNodes.value.map((node) => node.id)))
/** 선택한 항목의 모든 하위 항목. 상위를 고르면 자동으로 포함되므로 따로 고를 수 없음 */
const includedIds = computed(() => {
  const ids = new Set<string>()
  if (!props.multiple) return ids
  const visit = (nodes: SearchNode[] = []) => {
    for (const node of nodes) {
      ids.add(node.id)
      visit(node.children)
    }
  }
  selectedNodes.value.forEach((node) => visit(node.children))
  return ids
})
const isLocked = ({ id }: SearchNode) =>
  !selectedIds.value.has(id) && (includedIds.value.has(id) || !!props.itemStatus?.get(id)?.disabled)

const parentIds = (paths: SearchNode[][]) =>
  paths.flatMap((path) => path.slice(0, -1).map((node) => node.id))

// 항목이 바뀌면 처음 상태로 펼침 (선택된 항목은 계속 보이게 함). keepExpanded면 지금 상태를 유지
watch(
  () => props.items,
  (items, before) => {
    if (props.keepExpanded && before) {
      const old = new Set(before.map((item) => item.id))
      const added = items.map((item) => item.id).filter((id) => !old.has(id))
      if (added.length) expanded.value = [...expanded.value, ...added]
      return
    }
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
function isCheckboxClick(event: TreeEvent) {
  const { target } = event.detail.originalEvent
  return target instanceof Element && !!target.closest('[data-tree-checkbox]')
}
const isClick = (event: TreeEvent) => event.detail.originalEvent.type === 'click'

function onSelect(event: TreeEvent, node: SearchNode) {
  // 선택 상태는 selectedPaths만 따르도록 reka-ui가 직접 바꾸지 않게 함
  if (props.multiple) event.preventDefault()
  // 키보드(Enter)로는 그대로 체크할 수 있음
  if (props.multiple && isClick(event) && !isCheckboxClick(event)) return
  if (isLocked(node)) return
  emit('select', node)
}

function onToggle(event: TreeEvent) {
  if (props.multiple && isCheckboxClick(event)) event.preventDefault()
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
      class="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex h-8 items-center gap-1.5 rounded-md pr-2 outline-none select-none focus-visible:ring-2 data-[selected]:font-medium"
      :class="[
        // 체크만 하는 트리에서 하위 항목이 없는 줄은 눌러도 동작이 없음
        multiple && !item.hasChildren ? 'cursor-default' : 'cursor-pointer',
        !multiple &&
          'data-[selected]:bg-sidebar-active data-[selected]:text-sidebar-active-foreground',
      ]"
      :style="{ paddingLeft: `${(item.level - 1) * 0.875 + 0.25}rem` }"
      @select="(event) => onSelect(event as TreeEvent, item.value)"
      @toggle="(event) => onToggle(event as TreeEvent)"
    >
      <ChevronRight
        class="size-4 shrink-0 transition-transform"
        :class="{ 'rotate-90': isExpanded, invisible: !item.hasChildren }"
      />
      <!-- 체크박스 주변까지 눌리도록 줄 높이만큼 여백을 포함 -->
      <span
        v-if="multiple"
        data-tree-checkbox
        class="group/checkbox -mx-1 flex h-8 shrink-0 items-center px-1"
        :class="isLocked(item.value) ? 'cursor-not-allowed' : 'cursor-pointer'"
      >
        <span
          class="flex size-4 items-center justify-center rounded-[4px] border"
          :class="
            isSelected
              ? 'bg-primary border-primary text-primary-foreground'
              : isLocked(item.value)
                ? 'border-input bg-muted text-muted-foreground opacity-60'
                : 'border-input group-hover/checkbox:border-foreground/50'
          "
        >
          <Check v-if="isSelected || includedIds.has(item.value.id)" class="size-3" />
        </span>
      </span>
      <component
        :is="typeIcons?.[item.value.type] ?? (item.hasChildren ? Folder : File)"
        class="size-4 shrink-0"
        :class="isLocked(item.value) && 'text-muted-foreground'"
      />
      <span class="truncate" :class="isLocked(item.value) && 'text-muted-foreground'">{{
        item.value.name
      }}</span>
      <span
        v-if="itemStatus?.has(item.value.id)"
        class="shrink-0 rounded-md px-2 py-0.5 text-xs font-medium"
        :class="itemStatus.get(item.value.id)!.class"
      >
        {{ itemStatus.get(item.value.id)!.label }}
      </span>
      <span v-if="!isSelected && includedIds.has(item.value.id)" class="sr-only">
        (선택한 상위 데이터에 포함)
      </span>
      <span
        v-if="counts?.has(item.value.id)"
        class="ml-auto shrink-0 rounded px-1.5 text-xs font-medium tabular-nums"
        :class="isSelected ? 'bg-sidebar-active-foreground/20' : 'bg-muted text-muted-foreground'"
      >
        {{ counts.get(item.value.id)!.toLocaleString() }}
      </span>
    </TreeItem>
  </TreeRoot>
</template>
