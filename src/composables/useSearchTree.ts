import { useQueries, useQuery } from '@tanstack/vue-query'
import { computed, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { searchApi, type SearchNode } from '@/api/search'

/** 한 번 불러온 하위 항목을 다시 조회하지 않고 쓰는 시간 */
const STALE_TIME = 5 * 60 * 1000

/**
 * 탐색 트리를 필요한 만큼만 불러온다.
 * 처음에는 최상위 항목만, 이후에는 펼치거나(load) 선택한 항목의 바로 아래 항목만 조회한다.
 * 선택한 항목의 상위 경로를 아직 모르면(주소로 바로 연 경우) 경로를 먼저 조회한 뒤 그 경로만 펼친다.
 */
export function useSearchTree(
  keyword: MaybeRefOrGetter<string>,
  selectedId: MaybeRefOrGetter<string>,
) {
  const q = computed(() => toValue(keyword))
  const nodeId = computed(() => toValue(selectedId))

  // 하위 항목을 조회할 항목들. 접어도 유지되고, 검색어가 바뀌면 비움
  // (이전 항목을 새 검색어로 조회하지 않도록 바로(sync) 비움)
  const openedIds = ref<string[]>([])
  watch(q, () => (openedIds.value = []), { flush: 'sync' })

  // 맨 앞의 undefined 는 최상위 항목
  const parentIds = computed<(string | undefined)[]>(() => [undefined, ...openedIds.value])

  const results = useQueries({
    queries: () => {
      const search = q.value
      return parentIds.value.map((parentId) => ({
        queryKey: ['search', 'children', search, parentId ?? null],
        queryFn: () => searchApi.children(search, parentId),
        staleTime: STALE_TIME,
      }))
    },
    shallow: true,
  })

  const branches = computed(
    () => new Map(parentIds.value.map((id, index) => [id, results.value[index]])),
  )

  const roots = computed(() => branches.value.get(undefined)?.data ?? [])
  const childrenOf = (node: SearchNode) => branches.value.get(node.id)?.data
  const isLoading = (node: SearchNode) => !!branches.value.get(node.id)?.isFetching
  const isError = (node: SearchNode) => !!branches.value.get(node.id)?.isError

  /** 하위 항목을 조회. 이미 조회했으면 그대로 두고, 실패했으면 다시 시도 */
  function load(id: string) {
    if (!openedIds.value.includes(id)) openedIds.value = [...openedIds.value, id]
    else if (branches.value.get(id)?.isError) branches.value.get(id)?.refetch()
  }

  function findLoadedPath(nodes: SearchNode[], id: string): SearchNode[] {
    for (const node of nodes) {
      if (node.id === id) return [node]
      const path = findLoadedPath(childrenOf(node) ?? [], id)
      if (path.length) return [node, ...path]
    }
    return []
  }

  const loadedPath = computed(() => (nodeId.value ? findLoadedPath(roots.value, nodeId.value) : []))

  const pathQuery = useQuery({
    queryKey: ['search', 'path', q, nodeId],
    queryFn: () => searchApi.path(q.value, nodeId.value),
    enabled: () => !!nodeId.value && !loadedPath.value.length,
    staleTime: STALE_TIME,
  })

  /** 최상위 항목부터 선택된 항목까지 (선택이 없으면 빈 배열) */
  const selectedPath = computed(() => {
    if (!nodeId.value) return []
    return loadedPath.value.length ? loadedPath.value : (pathQuery.data.value ?? [])
  })
  const selected = computed(() => selectedPath.value.at(-1))

  // 선택된 항목과 그 상위 항목의 하위 항목을 조회 (본문 목록·트리·브레드크럼에 필요)
  watch(
    [q, () => selectedPath.value.map((node) => node.id).join('\n')],
    () => selectedPath.value.filter((node) => node.childCount).forEach((node) => load(node.id)),
    { immediate: true },
  )

  // 본문 목록: 선택한 항목의 하위 항목 (선택 전에는 최상위 항목)
  const current = computed(() => branches.value.get(selected.value?.id))
  const rows = computed(() => current.value?.data ?? [])

  const isPathPending = computed(() => !!nodeId.value && !selected.value)
  const error = computed(
    () => (isPathPending.value ? pathQuery.error.value : null) ?? current.value?.error ?? null,
  )
  const isPending = computed(() => {
    if (error.value) return false
    if (isPathPending.value && pathQuery.isFetching.value) return true
    if (selected.value && !selected.value.childCount) return false
    return !current.value?.data
  })

  /** 본문에 표시된 오류를 다시 시도 */
  function retry() {
    if (isPathPending.value && pathQuery.error.value) pathQuery.refetch()
    else current.value?.refetch()
  }

  return {
    roots,
    childrenOf,
    isLoading,
    isError,
    load,
    selectedPath,
    selected,
    rows,
    isPending,
    error,
    retry,
  }
}
