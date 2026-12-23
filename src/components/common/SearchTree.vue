<script setup lang="ts">
import { ChevronRight, File, Folder, LoaderCircle, TriangleAlert } from '@lucide/vue'
import { TreeItem, TreeRoot } from 'reka-ui'
import { ref, watch } from 'vue'
import type { SearchNode } from '@/api/search'
import { useSidebar } from '@/components/ui/sidebar'

// 검색 결과 트리. SidebarProvider 안에서 사용
// 하위 항목은 펼칠 때 load 이벤트로 요청하고, 부모가 childrenOf 로 돌려줌
// 방향키로 이동·펼치기, Enter로 선택 (reka-ui Tree 기본 동작)
const props = defineProps<{
  items: SearchNode[]
  /** 불러온 하위 항목 (아직 불러오지 않았으면 undefined) */
  childrenOf: (node: SearchNode) => SearchNode[] | undefined
  isLoading: (node: SearchNode) => boolean
  isError: (node: SearchNode) => boolean
  /** 최상위 항목부터 선택된 항목까지 (선택이 없으면 빈 배열) */
  selectedPath: SearchNode[]
}>()

const emit = defineEmits<{
  select: [node: SearchNode]
  /** 항목을 펼쳐 하위 항목이 필요할 때 */
  load: [id: string]
}>()

const { isMobile, setOpenMobile } = useSidebar()

const expanded = ref<string[]>([])

// 빈 배열을 돌려주면 아직 불러오지 않았어도 펼칠 수 있는 항목으로 표시됨
const getChildren = (node: SearchNode) =>
  node.childCount ? (props.childrenOf(node) ?? []) : undefined

watch(expanded, (ids, before) => {
  ids.filter((id) => !before.includes(id)).forEach((id) => emit('load', id))
})

// 하위 항목을 불러올 때마다 접어 둔 항목이 다시 펼쳐지지 않도록 id로 비교
// 새로고침·브레드크럼 등으로 선택이 바뀌면 상위 항목을 펼쳐 선택된 항목이 보이게 함
watch(
  () => props.selectedPath.map((node) => node.id).join('\n'),
  () => {
    const parents = props.selectedPath.slice(0, -1).map((node) => node.id)
    expanded.value = [...new Set([...expanded.value, ...parents])]
  },
  { immediate: true },
)

function onSelect(node: SearchNode) {
  emit('select', node)
  // 모바일에서는 더 펼칠 하위 항목이 없을 때만 시트를 닫아 본문이 보이게 함
  if (isMobile.value && !node.childCount) setOpenMobile(false)
}
</script>

<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    v-model:expanded="expanded"
    :items="items"
    :get-key="(node) => node.id"
    :get-children="getChildren"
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
      <LoaderCircle
        v-if="isExpanded && isLoading(item.value)"
        aria-label="불러오는 중"
        class="size-4 shrink-0 animate-spin motion-reduce:animate-none"
      />
      <ChevronRight
        v-else
        class="size-4 shrink-0 transition-transform"
        :class="{ 'rotate-90': isExpanded, invisible: !item.hasChildren }"
      />
      <component :is="item.hasChildren ? Folder : File" class="size-4 shrink-0" />
      <span class="truncate">{{ item.value.name }}</span>
      <span
        v-if="isExpanded && !isLoading(item.value) && isError(item.value)"
        title="불러오지 못했습니다. 접었다가 다시 펼치면 다시 시도합니다."
        class="ml-auto shrink-0"
      >
        <TriangleAlert class="size-4" />
        <span class="sr-only">불러오지 못함</span>
      </span>
    </TreeItem>
  </TreeRoot>
</template>
