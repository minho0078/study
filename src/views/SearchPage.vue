<script setup lang="ts">
// 에스테이트 탐색 화면: 위에는 탐색 조건(쿼리), 아래에는 브레드크럼과 탐색 트리, 결과 목록, 상세 정보
// 트리에는 검색 결과를 표시하고, 검색어가 없으면 전체 데이터를 표시
import { useQuery } from '@tanstack/vue-query'
import { useMediaQuery } from '@vueuse/core'
import { computed, useTemplateRef, watch, watchPostEffect } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { searchApi, type SearchNode } from '@/api/search'
import { ErrorMessage, ListPagination } from '@/components/common'
import { PageHeader, type BreadcrumbEntry } from '@/components/layout'
import {
  SearchNodeDetail,
  SearchQueryBar,
  SearchResultCard,
  SearchResultHeader,
  SearchTree,
} from '@/components/search'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { PAGE_SIZE, usePagination } from '@/composables/usePagination'
import {
  ASSET_TYPES,
  buildExploreTree,
  descendantPaths,
  exploreNodeId,
  GROUPED_TYPES,
  matchesDomains,
  parseAssetTypes,
  type AssetType,
} from '@/lib/exploreTree'
import {
  filterValues,
  mapFilters,
  matchesFilters,
  SEARCH_FILTERS,
  type SearchFilters,
} from '@/lib/searchFilters'
import { findNodePath } from '@/lib/searchNodes'
import { parseSearchSort, sortPaths, type SearchSort } from '@/lib/searchSort'
import { useDomainStore } from '@/stores/domain'

const route = useRoute()
const router = useRouter()
// GNB에서 고른 도메인 (빈 배열이면 모든 도메인)
const domain = useDomainStore()

// 검색어(?q=), 선택한 항목(?node=), 데이터 자산 유형(?type=), 그 밖의 조건(?owner= 등), 정렬(?sort=), 목록 페이지(?page=),
// 상세 정보를 볼 항목(?asset=)은 URL을 기준으로 사용
// → 새로고침·뒤로 가기·주소 공유 시에도 유지됨
const queryValue = (key: string) => {
  const value = route.query[key]
  return ((Array.isArray(value) ? value[0] : value) ?? '').trim()
}
const keyword = computed(() => queryValue('q'))
const nodeId = computed(() => queryValue('node'))
const types = computed(() => parseAssetTypes(queryValue('type')))
const sort = computed(() => parseSearchSort(queryValue('sort')))

const { data, error, isFetching } = useQuery({
  queryKey: ['search', keyword],
  queryFn: ({ signal }) => searchApi.search(keyword.value, signal),
})

const tree = computed(() => data.value?.tree ?? [])

const selectedPath = computed(() => findNodePath(tree.value, nodeId.value))
const selected = computed(() => selectedPath.value.at(-1))

// 데이터에 있는 값만 조건으로 고를 수 있음
const filterChoices = computed(() => {
  const paths = descendantPaths(tree.value)
  return mapFilters((key) =>
    [...new Set(paths.flatMap((path) => filterValues(path, key)))].sort((a, b) =>
      a.localeCompare(b, 'ko'),
    ),
  )
})
// 값에 쉼표가 들어갈 수 있으므로 여러 개를 고르면 ?owner=A&owner=B 처럼 나눠 적음
const filters = computed<SearchFilters>(() =>
  mapFilters((key) => {
    const values = [route.query[key]].flat()
    return filterChoices.value[key].filter((value) => values.includes(value))
  }),
)

const matches = (path: SearchNode[]) =>
  matchesDomains(path, domain.selected) && matchesFilters(path, filters.value)
/** 위치 말고 다른 조건이 있는지 여부 */
const hasConditions = computed(
  () =>
    !!types.value.length ||
    !!domain.selected.length ||
    SEARCH_FILTERS.some(({ key }) => filters.value[key].length),
)

// 왼쪽 트리: 테이블과 열은 '테이블들'·'열들'로 묶어서 표시
const exploreTree = computed(() => buildExploreTree(tree.value, matches))
const explorePath = computed(() => {
  const id = exploreNodeId(selectedPath.value, types.value, exploreTree.value.groups)
  return findNodePath(exploreTree.value.items, id)
})

const children = computed(() => (selected.value ? (selected.value.children ?? []) : tree.value))
// 선택한 위치(없으면 전체) 아래의 모든 데이터와, 그중 조건에 맞는 데이터
const located = computed(() => descendantPaths(children.value, selectedPath.value))
const descendants = computed(() => located.value.filter(matches))
const typeCounts = computed(
  () =>
    Object.fromEntries(
      ASSET_TYPES.map((type) => [
        type,
        descendants.value.filter((path) => path.at(-1)!.type === type).length,
      ]),
    ) as Record<AssetType, number>,
)

// 본문 목록: 선택한 위치 아래의 모든 테이블과 열. 유형을 고르면 그 유형의 데이터만
const isShownType = (path: SearchNode[]) => {
  const shown: readonly string[] = types.value.length ? types.value : GROUPED_TYPES
  return shown.includes(path.at(-1)!.type)
}
const rows = computed(() => sortPaths(descendants.value.filter(isShownType), sort.value))

// 조건 메뉴의 개수: 그 값을 골랐을 때 나올 결과 수. 같은 조건에서 이미 고른 값은 빼고 셈
const filterOptions = computed(() =>
  mapFilters((key) => {
    const paths = located.value.filter(
      (path) =>
        isShownType(path) &&
        matchesDomains(path, domain.selected) &&
        matchesFilters(path, filters.value, key),
    )
    return filterChoices.value[key].map((value) => ({
      value,
      label: value,
      count: paths.filter((path) => filterValues(path, key).includes(value)).length,
    }))
  }),
)

/** 상세 정보를 볼 항목이 있는 페이지. 목록에 없으면 1페이지 */
const assetPage = computed(() => {
  const index = rows.value.findIndex((path) => path.at(-1)!.id === queryValue('asset'))
  return Math.floor(Math.max(index, 0) / PAGE_SIZE) + 1
})

// 주소에 page가 없으면(다른 항목이나 검색어로 이동한 경우 등) 1페이지나 asset이 있는 페이지를 표시
const { page, pagedRows } = usePagination(
  rows,
  computed({
    get: () => Number(queryValue('page')) || assetPage.value,
    set: (value) =>
      router.push({
        query: { ...route.query, page: value > 1 ? value : undefined, asset: undefined },
      }),
  }),
)

// 도메인을 바꾸면 목록이 달라지므로 1페이지부터 표시
watch(
  () => domain.selected,
  () => router.replace({ query: { ...route.query, page: undefined, asset: undefined } }),
)

// 넓은 화면(xl)에서는 상세 정보를 항상 오른쪽에 표시: 고른 항목 > 첫 번째 결과 > 현재 위치 순
const isWide = useMediaQuery('(min-width: 80rem)')
const detailPath = computed(() => {
  const picked = pagedRows.value.find((path) => path.at(-1)!.id === queryValue('asset'))
  if (picked || !isWide.value) return picked
  if (rows.value.length) return pagedRows.value[0]
  // 조건에 맞지 않을 때는 비워 둠
  return selected.value && !types.value.length && matches(selectedPath.value)
    ? selectedPath.value
    : undefined
})

// 고른 항목이 있는 주소로 화면을 열면(새 창, 새로고침 등) 그 항목이 보이도록 처음 한 번만 스크롤
const resultList = useTemplateRef('resultList')
let shouldReveal = !!queryValue('asset')
watchPostEffect(() => {
  if (!shouldReveal || !data.value) return
  shouldReveal = false
  const card = resultList.value?.querySelector('[aria-pressed="true"]')
  const area = card?.closest('[data-scroll-area]')
  if (!card || !area) return
  const { top, bottom } = card.getBoundingClientRect()
  const view = area.getBoundingClientRect()
  // 이미 다 보이면 움직이지 않음
  if (top < view.top || bottom > view.bottom) card.scrollIntoView({ block: 'center' })
})

function selectAsset(id: string | undefined) {
  // 넓은 화면에서는 카드를 여러 번 눌러도 뒤로 가기 한 번에 이전 위치로 돌아가게 함
  // 좁은 화면에서는 뒤로 가기로 시트를 닫을 수 있게 함
  const query = { ...route.query, asset: id }
  if (isWide.value || !id) router.replace({ query })
  else router.push({ query })
}

// 어디로 이동해도 유지하는 검색어와 정렬. 값이 없으면 주소에 빈 ?q= 등을 남기지 않음
const baseQuery = computed(() => ({
  ...(keyword.value && { q: keyword.value }),
  ...(sort.value && { sort: sort.value }),
}))

// 정렬을 바꾸면 1페이지부터 표시
const setSort = (value: SearchSort) =>
  router.push({
    query: { ...route.query, sort: value || undefined, page: undefined, asset: undefined },
  })

const exploreRoute = (
  node?: SearchNode,
  assetTypes: AssetType[] = [],
  searchFilters?: SearchFilters,
): RouteLocationRaw => ({
  name: 'search',
  query: {
    ...baseQuery.value,
    ...(node && { node: node.id }),
    ...(assetTypes.length && { type: assetTypes.join(',') }),
    ...searchFilters,
  },
})
// 목록·브레드크럼에서는 그 항목 자체를 보러 가는 것이므로 다른 조건을 남기지 않음
const nodeRoute = (node: SearchNode) => exploreRoute(node)

// 트리에서 위치를 고르면 다른 조건은 유지하고, 묶음을 고르면 유형만 그 유형으로 바꿈
function selectTreeNode(node: SearchNode) {
  const group = exploreTree.value.groups.get(node.id)
  router.push(
    group
      ? exploreRoute(group.parent, [group.type], filters.value)
      : exploreRoute(node, types.value, filters.value),
  )
}

const breadcrumbs = computed<BreadcrumbEntry[]>(() => [
  {
    title: '에스테이트 탐색',
    to: { name: 'search', query: baseQuery.value },
  },
  ...selectedPath.value.map((node, index) => ({
    title: node.name,
    to: nodeRoute(node),
    siblings: (index ? (selectedPath.value[index - 1]?.children ?? []) : tree.value).map(
      (sibling) => ({
        title: sibling.name,
        to: nodeRoute(sibling),
        active: sibling.id === node.id,
      }),
    ),
  })),
])
</script>

<template>
  <!-- 깊은 항목도 이름이 보이도록 기본(16rem)보다 넓게 -->
  <SidebarProvider class="min-h-0 flex-1 flex-col" style="--sidebar-width: 20rem">
    <div class="px-4 pt-4">
      <SearchQueryBar
        :path="selectedPath"
        :types="types"
        :type-counts="typeCounts"
        :filters="filters"
        :filter-options="filterOptions"
        @update:types="(value) => router.push(exploreRoute(selected, value, filters))"
        @update:filters="(value) => router.push(exploreRoute(selected, types, value))"
        @select-node="(node) => router.push(exploreRoute(node, types, filters))"
        @clear="router.push(exploreRoute())"
      />
    </div>

    <PageHeader :breadcrumbs="breadcrumbs" class="h-12!" />

    <!-- 트리는 화면이 아니라 이 영역의 왼쪽에 붙음 -->
    <div class="relative flex min-h-96 flex-1">
      <Sidebar variant="floating" class="absolute h-full pl-4">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>에스테이트 탐색</SidebarGroupLabel>
            <SidebarGroupContent>
              <SearchTree
                v-if="tree.length"
                :items="exploreTree.items"
                :selected-path="explorePath"
                :counts="exploreTree.counts"
                @select="selectTreeNode"
              />
              <p v-else-if="data" class="text-muted-foreground px-2 text-sm">
                표시할 항목이 없습니다.
              </p>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset class="min-w-0">
        <div class="flex flex-col gap-6 p-4 pt-2">
          <!-- 화면에는 표시하지 않고 스크린 리더에만 알려 주는 제목 -->
          <h1 class="sr-only">{{ keyword ? `‘${keyword}’ 검색 결과` : '전체 데이터' }}</h1>

          <ErrorMessage v-if="error" title="데이터를 불러오지 못했습니다." :error="error" />
          <p v-else-if="isFetching && !data" class="text-muted-foreground text-sm">불러오는 중…</p>
          <p v-else-if="!tree.length" class="text-muted-foreground text-sm">
            {{ keyword ? '검색 결과가 없습니다.' : '표시할 데이터가 없습니다.' }}
          </p>

          <template v-else>
            <div class="flex items-start gap-4">
              <div v-if="rows.length" class="min-w-0 flex-1 space-y-3">
                <p class="text-muted-foreground text-sm" aria-live="polite">
                  결과 {{ rows.length.toLocaleString() }}건
                </p>
                <div>
                  <SearchResultHeader :model-value="sort" @update:model-value="setSort" />
                  <ul ref="resultList" aria-label="탐색 결과" class="space-y-2">
                    <SearchResultCard
                      v-for="path in pagedRows"
                      :key="path.at(-1)!.id"
                      :path="path"
                      :active="path === detailPath"
                      @select="selectAsset(path.at(-1)!.id)"
                    />
                  </ul>
                </div>
                <ListPagination v-model:page="page" :total="rows.length" />
              </div>
              <p v-else class="text-muted-foreground min-w-0 flex-1 text-sm">
                {{
                  hasConditions ? '조건에 맞는 데이터가 없습니다.' : '하위 테이블과 열이 없습니다.'
                }}
              </p>

              <!-- 스크롤해도 GNB(h-16) 아래에 고정하고, 내용이 길면 패널 안에서 스크롤 -->
              <aside
                v-if="isWide && detailPath"
                aria-label="상세 정보"
                class="bg-background sticky top-4 max-h-[calc(100svh-6rem)] w-80 shrink-0 overflow-y-auto rounded-xl border"
              >
                <SearchNodeDetail :path="detailPath" :node-route="nodeRoute" />
              </aside>
            </div>
          </template>
        </div>
      </SidebarInset>
    </div>

    <!-- 좁은 화면에서는 카드를 눌렀을 때만 시트로 표시 -->
    <Sheet
      v-if="!isWide"
      :open="!!detailPath"
      @update:open="(open) => !open && selectAsset(undefined)"
    >
      <SheetContent class="gap-0 overflow-y-auto" :aria-describedby="undefined">
        <SheetTitle class="sr-only">상세 정보</SheetTitle>
        <SearchNodeDetail v-if="detailPath" :path="detailPath" :node-route="nodeRoute" />
      </SheetContent>
    </Sheet>
  </SidebarProvider>
</template>
