<script setup lang="ts">
import { computed } from 'vue'
import type { SearchNode } from '@/api/search'
import { DataTree } from '@/components/common'
import { useSidebar } from '@/components/ui/sidebar'
import { nodeTypeIcons } from './nodeTypeIcons'

// 사이드바에 표시하는 탐색 트리. SidebarProvider 안에서 사용
const props = defineProps<{
  items: SearchNode[]
  /** 최상위 항목부터 선택된 항목까지 (선택이 없으면 빈 배열) */
  selectedPath: SearchNode[]
  /** 항목 id별로 이름 오른쪽에 표시할 개수 */
  counts?: Map<string, number>
}>()

const emit = defineEmits<{
  select: [node: SearchNode]
}>()

const selectedPaths = computed(() => (props.selectedPath.length ? [props.selectedPath] : []))

const { isMobile, setOpenMobile } = useSidebar()

function onSelect(node: SearchNode) {
  emit('select', node)
  // 모바일에서는 더 펼칠 하위 항목이 없을 때만 시트를 닫아 본문이 보이게 함
  if (isMobile.value && !node.children?.length) setOpenMobile(false)
}
</script>

<template>
  <DataTree
    :items="items"
    :selected-paths="selectedPaths"
    :type-icons="nodeTypeIcons"
    :counts="counts"
    keep-expanded
    aria-label="에스테이트 탐색 트리"
    @select="onSelect"
  />
</template>
