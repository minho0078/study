<script setup lang="ts">
import { ChevronDown, Search, X } from '@lucide/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { findNodePath, removeNestedIds, type SearchNode } from '@/api/search'
import { Button } from '@/components/ui/button'
import DataTree from './DataTree.vue'
import type { TreeItemStatus } from './types'

defineOptions({ inheritAttrs: false })

// 데이터를 트리에서 여러 개 고르는 콤보박스. 값은 선택한 항목의 id 목록
// 고른 항목은 아래에 목록으로 보여 주고, 목록에서 바로 뺄 수 있음
const props = defineProps<{
  items: SearchNode[]
  isLoading?: boolean
  error?: Error | null
  placeholder?: string
  /** 항목 id별 상태 배지와 선택 가능 여부 */
  itemStatus?: Map<string, TreeItemStatus>
}>()

const emit = defineEmits<{
  /** 불러오기에 실패한 뒤 다시 시도를 누를 때 */
  retry: []
}>()

const model = defineModel<string[]>({ required: true })

const open = ref(false)
const filter = ref('')
watch(open, () => (filter.value = ''))

const selectedPaths = computed(() =>
  model.value.map((id) => findNodePath(props.items, id)).filter((path) => path.length),
)
const parentPath = (path: SearchNode[]) =>
  path
    .slice(0, -1)
    .map((node) => `${node.name} / `)
    .join('')

/** 이름이나 설명에 검색어가 있는 항목과 그 상위 항목만 남기고, 펼쳐야 할 상위 항목을 함께 돌려줌 */
function filterTree(nodes: SearchNode[], text: string) {
  const expanded: string[] = []
  const visit = (list: SearchNode[]): SearchNode[] =>
    list.flatMap((node) => {
      const children = visit(node.children ?? [])
      if (children.length) expanded.push(node.id)
      const matched = `${node.name}\n${node.description ?? ''}`.toLowerCase().includes(text)
      // 찾은 항목은 하위 항목도 계속 펼쳐 볼 수 있게 모두 남김
      if (matched) return [node]
      return children.length ? [{ ...node, children }] : []
    })
  return { items: visit(nodes), expanded }
}

const filtered = computed(() => {
  const text = filter.value.trim().toLowerCase()
  return text ? filterTree(props.items, text) : { items: props.items, expanded: undefined }
})

const list = useTemplateRef<HTMLElement>('list')

// 열 때 선택된 항목이 보이도록 목록만 스크롤 (scrollIntoView는 페이지까지 움직일 수 있음)
function showSelected() {
  const item = list.value?.querySelector<HTMLElement>('[data-selected]')
  if (list.value && item) list.value.scrollTop = item.offsetTop - list.value.clientHeight / 2
}

function focusTree() {
  const items = list.value?.querySelectorAll<HTMLElement>('[role=treeitem]')
  items?.[0]?.focus()
}

function toggle(node: SearchNode) {
  if (model.value.includes(node.id)) remove(node.id)
  // 먼저 고른 하위 항목은 상위 항목 하나로 합침
  else model.value = removeNestedIds(props.items, [...model.value, node.id])
}

function remove(id: string) {
  model.value = model.value.filter((value) => value !== id)
}

const trigger = useTemplateRef<HTMLButtonElement>('trigger')

// 누른 삭제 버튼이 사라지므로 초점을 콤보박스로 옮김
function removeFromList(id: string) {
  remove(id)
  trigger.value?.focus()
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button
        ref="trigger"
        type="button"
        role="combobox"
        v-bind="$attrs"
        class="border-input text-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 flex h-9 w-full min-w-0 items-center gap-2 rounded-md border bg-transparent px-2.5 text-left text-base shadow-xs outline-none focus-visible:ring-3 aria-invalid:ring-3 md:text-sm"
      >
        <span v-if="model.length">{{ model.length }}개 선택됨</span>
        <span v-else class="text-muted-foreground min-w-0 truncate">{{ placeholder }}</span>
        <ChevronDown class="text-muted-foreground ml-auto size-4 shrink-0" />
      </button>
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        align="start"
        :side-offset="4"
        aria-label="데이터 선택"
        class="bg-popover text-popover-foreground ring-foreground/10 z-50 flex max-h-(--reka-popover-content-available-height) w-(--reka-popover-trigger-width) flex-col overflow-hidden rounded-md shadow-md ring-1 outline-none"
        @open-auto-focus="showSelected"
      >
        <div class="flex shrink-0 items-center gap-2 border-b px-3">
          <Search class="text-muted-foreground size-4 shrink-0" />
          <input
            v-model="filter"
            type="text"
            aria-label="데이터 이름으로 찾기"
            placeholder="이름으로 찾기"
            autocomplete="off"
            class="placeholder:text-muted-foreground h-10 w-full min-w-0 bg-transparent text-base outline-none md:text-sm"
            @keydown.down.prevent="focusTree"
          />
        </div>

        <div ref="list" class="relative max-h-72 min-h-0 overflow-y-auto p-2">
          <DataTree
            v-if="filtered.items.length"
            :items="filtered.items"
            :default-expanded="filtered.expanded"
            :selected-paths="selectedPaths"
            :item-status="itemStatus"
            multiple
            aria-label="데이터 목록"
            @select="toggle"
          />
          <p v-else-if="isLoading" class="text-muted-foreground p-2 text-sm">불러오는 중…</p>
          <div v-else-if="error" role="alert" class="space-y-2 p-2 text-sm">
            <p class="text-destructive">데이터를 불러오지 못했습니다. {{ error.message }}</p>
            <Button type="button" variant="outline" size="sm" @click="emit('retry')">
              다시 시도
            </Button>
          </div>
          <p v-else class="text-muted-foreground p-2 text-sm">
            {{ items.length ? '찾는 데이터가 없습니다.' : '선택할 데이터가 없습니다.' }}
          </p>
        </div>

        <div class="flex shrink-0 items-center justify-between gap-3 border-t py-2 pr-2 pl-3">
          <span class="text-muted-foreground text-sm" aria-live="polite">
            {{ model.length }}개 선택됨
          </span>
          <Button type="button" size="sm" @click="open = false">완료</Button>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>

  <ul
    v-if="selectedPaths.length"
    aria-label="선택한 데이터"
    class="text-foreground divide-y rounded-md border text-sm"
  >
    <li
      v-for="path in selectedPaths"
      :key="path.at(-1)!.id"
      :title="path.map((node) => node.name).join(' / ')"
      class="flex items-center gap-2 py-1 pr-1 pl-2.5"
    >
      <!-- 좁으면 상위 경로부터 줄여 선택한 항목 이름이 보이게 함 -->
      <span class="flex min-w-0 whitespace-pre">
        <span
          v-if="path.length > 1"
          class="text-muted-foreground min-w-6 overflow-hidden text-ellipsis whitespace-pre"
          >{{ parentPath(path) }}</span
        >
        <span
          class="shrink-0 truncate font-medium"
          :class="path.length > 1 ? 'max-w-[calc(100%-1.5rem)]' : 'max-w-full'"
          >{{ path.at(-1)!.name }}</span
        >
      </span>
      <span class="text-muted-foreground ml-auto shrink-0">{{ path.at(-1)!.type }}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="`${path.map((node) => node.name).join(' / ')} 빼기`"
        @click="removeFromList(path.at(-1)!.id)"
      >
        <X />
      </Button>
    </li>
  </ul>
</template>
