<script setup lang="ts">
// /sidebar 와 같은 구성(사이드바 + 브레드크럼 헤더 + 본문)의 에스테이트 탐색 화면
// 사이드바에는 검색 결과 트리를 표시하고, 검색어가 없으면 전체 트리를 표시
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { findNodePath, searchApi, type SearchNode } from '@/api/search'
import {
  ListPagination,
  PageHeader,
  SearchForm,
  SearchTree,
  type BreadcrumbEntry,
} from '@/components/common'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePagination } from '@/composables/usePagination'

const route = useRoute()
const router = useRouter()

// 검색어(?q=), 선택한 항목(?node=), 목록 페이지(?page=)는 URL을 기준으로 사용
// → 새로고침·뒤로 가기·주소 공유 시에도 유지됨
const queryValue = (key: string) => {
  const value = route.query[key]
  return ((Array.isArray(value) ? value[0] : value) ?? '').trim()
}
const keyword = computed(() => queryValue('q'))
const nodeId = computed(() => queryValue('node'))

const { data, error, isFetching } = useQuery({
  queryKey: ['search', keyword],
  queryFn: () => searchApi.search(keyword.value),
})

const tree = computed(() => data.value?.tree ?? [])

const selectedPath = computed(() => findNodePath(tree.value, nodeId.value))
const selected = computed(() => selectedPath.value.at(-1))

// 본문 목록: 선택한 항목의 하위 항목 (선택 전에는 최상위 항목)
const rows = computed(() => (selected.value ? (selected.value.children ?? []) : tree.value))

// 다른 항목이나 검색어로 이동하는 주소에는 page가 없어 1페이지부터 표시
const { page, pagedRows } = usePagination(
  rows,
  computed({
    get: () => Number(queryValue('page')),
    set: (value) => router.push({ query: { ...route.query, page: value > 1 ? value : undefined } }),
  }),
)

// 검색어가 없으면 주소에 빈 ?q= 를 남기지 않음
const keywordQuery = computed(() => (keyword.value ? { q: keyword.value } : {}))

const nodeRoute = (node: SearchNode): RouteLocationRaw => ({
  name: 'search',
  query: { ...keywordQuery.value, node: node.id },
})

const breadcrumbs = computed<BreadcrumbEntry[]>(() => [
  {
    title: '에스테이트 탐색',
    to: { name: 'search', query: keywordQuery.value },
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
  <!-- 6뎁스까지 이름이 보이도록 기본(16rem)보다 넓게 -->
  <SidebarProvider class="min-h-0 flex-1" style="--sidebar-width: 19rem">
    <!-- GNB(h-16) 아래에서 시작 -->
    <Sidebar class="top-16 h-[calc(100svh-4rem)]">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>에스테이트 탐색</SidebarGroupLabel>
          <SidebarGroupContent>
            <SearchTree
              v-if="tree.length"
              :items="tree"
              :selected-path="selectedPath"
              @select="(node) => router.push(nodeRoute(node))"
            />
            <p v-else class="text-muted-foreground px-2 text-sm">표시할 항목이 없습니다.</p>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>

    <SidebarInset class="min-w-0">
      <PageHeader :breadcrumbs="breadcrumbs" />

      <div class="flex flex-col gap-6 p-4 pt-0">
        <!-- 넓은 화면에서는 GNB 검색창을 사용 -->
        <SearchForm :keyword="keyword" class="max-w-3xl lg:hidden" />

        <div class="space-y-1">
          <h1 class="text-lg font-semibold break-words">
            {{ keyword ? `‘${keyword}’ 검색 결과` : '전체 데이터' }}
          </h1>
          <p class="text-muted-foreground text-sm">
            API 연결 전이라 검색어와 관계없이 샘플 데이터를 표시하고 있습니다.
          </p>
        </div>

        <p v-if="error" class="text-destructive text-sm">
          데이터를 불러오지 못했습니다. {{ error.message }}
        </p>
        <p v-else-if="isFetching && !data" class="text-muted-foreground text-sm">불러오는 중…</p>
        <p v-else-if="!tree.length" class="text-muted-foreground text-sm">
          {{ keyword ? '검색 결과가 없습니다.' : '표시할 데이터가 없습니다.' }}
        </p>

        <template v-else>
          <div v-if="selected" class="space-y-1">
            <h2 class="font-semibold break-words">
              {{ selected.name }}
              <span class="text-muted-foreground text-sm font-normal">{{ selected.type }}</span>
            </h2>
            <p v-if="selected.description" class="text-sm">{{ selected.description }}</p>
          </div>

          <div v-if="rows.length" class="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>이름</TableHead>
                  <TableHead class="w-28">유형</TableHead>
                  <TableHead>설명</TableHead>
                  <TableHead class="w-28 text-right">하위 항목</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="node in pagedRows" :key="node.id">
                  <TableCell class="font-medium">
                    <RouterLink :to="nodeRoute(node)" class="hover:underline">
                      {{ node.name }}
                    </RouterLink>
                  </TableCell>
                  <TableCell>{{ node.type }}</TableCell>
                  <TableCell class="text-muted-foreground">{{ node.description }}</TableCell>
                  <TableCell class="text-right">{{ node.children?.length ?? 0 }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <ListPagination v-model:page="page" :total="rows.length" />
          </div>
          <p v-else class="text-muted-foreground text-sm">하위 항목이 없습니다.</p>
        </template>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
