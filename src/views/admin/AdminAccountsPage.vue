<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'
import { accountApi, type Account, type AssignableRole } from '@/api/accounts'
import {
  ErrorMessage,
  ListPagination,
  ListSearchInput,
  SortableTableHead,
  type SortDirection,
} from '@/components/common'
import { AccountRoleRow, StatusFilter } from '@/components/permission'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePagination } from '@/composables/usePagination'
import { searchList } from '@/lib/listSearch'

const { data, error, isPending, refetch } = useQuery({
  queryKey: ['accounts'],
  queryFn: accountApi.list,
})
const accounts = computed(() => data.value ?? [])

const keyword = ref('')
/** 검색어에 맞는 계정. 역할별 개수도 이 안에서 셈 */
const found = computed(() =>
  searchList(accounts.value, keyword.value, ({ name, email, department }) => [
    name,
    email,
    department,
  ]),
)

const filter = ref<AssignableRole | 'all'>('all')
const filters = computed(() => [
  { value: 'all' as const, label: '전체', count: found.value.length },
  ...(['ADMIN', 'USER'] as const).map((role) => ({
    value: role,
    label: role,
    count: found.value.filter((account) => account.role === role).length,
  })),
])
const rows = computed(() =>
  found.value.filter(({ role }) => filter.value === 'all' || role === filter.value),
)

type SortKey = 'name' | 'department' | 'role'
/** 정렬할 열과 방향. 정렬하기 전에는 받은 순서 그대로 표시 */
const sort = ref<{ key: SortKey; direction: SortDirection }>()
const directionOf = (key: SortKey) => (sort.value?.key === key ? sort.value.direction : undefined)

const sortedRows = computed(() => {
  if (!sort.value) return rows.value
  const { key, direction } = sort.value
  const sign = direction === 'ascending' ? 1 : -1
  const compare = (a: Account, b: Account) => {
    const [x, y] = [a[key], b[key]]
    // 부서가 없는 계정은 방향과 관계없이 맨 뒤에 표시
    if (!x || !y) return Number(!x) - Number(!y)
    return sign * x.localeCompare(y, 'ko')
  }
  // 값이 같으면 이름순
  return [...rows.value].sort((a, b) => compare(a, b) || a.name.localeCompare(b.name, 'ko'))
})

const { page, pagedRows } = usePagination(sortedRows)
watch([filter, keyword, sort], () => (page.value = 1))
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">ADMIN 관리</h1>
      <p class="text-muted-foreground text-sm">
        권한 신청을 승인하거나 반려할 ADMIN을 임명하고 해제합니다.
      </p>
    </div>

    <div class="bg-background overflow-hidden rounded-xl border">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <StatusFilter v-model="filter" :items="filters" label="역할별로 보기" />
        <ListSearchInput
          v-model="keyword"
          label="계정 검색"
          placeholder="이름, 이메일, 부서로 검색"
          class="w-full sm:w-72"
        />
      </div>

      <Table class="md:table-fixed">
        <TableHeader>
          <TableRow class="bg-muted/50 hover:bg-muted/50">
            <SortableTableHead
              class="pl-4"
              :direction="directionOf('name')"
              @sort="sort = { key: 'name', direction: $event }"
            >
              계정
            </SortableTableHead>
            <SortableTableHead
              class="w-56 max-md:hidden"
              :direction="directionOf('department')"
              @sort="sort = { key: 'department', direction: $event }"
            >
              부서
            </SortableTableHead>
            <!-- 역할을 하나만 골라 보면 모두 같은 역할이라 정렬하지 않음 -->
            <SortableTableHead
              v-if="filter === 'all'"
              class="w-28"
              :direction="directionOf('role')"
              @sort="sort = { key: 'role', direction: $event }"
            >
              역할
            </SortableTableHead>
            <TableHead v-else class="w-28">역할</TableHead>
            <TableHead class="w-28 pr-6 text-right">ADMIN</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AccountRoleRow v-for="account in pagedRows" :key="account.id" :account="account" />
          <TableEmpty v-if="isPending" :colspan="4">불러오는 중…</TableEmpty>
          <TableEmpty v-else-if="error" :colspan="4">
            <div class="flex flex-col items-center gap-3 text-center">
              <ErrorMessage title="계정 목록을 불러오지 못했습니다." :error="error" />
              <Button type="button" variant="outline" size="sm" @click="refetch()"
                >다시 시도</Button
              >
            </div>
          </TableEmpty>
          <TableEmpty v-else-if="!rows.length" :colspan="4">
            {{ keyword.trim() ? '검색 결과가 없습니다.' : '해당하는 계정이 없습니다.' }}
          </TableEmpty>
        </TableBody>
      </Table>
      <ListPagination v-model:page="page" :total="rows.length" inset />
    </div>
  </section>
</template>
