<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { grantedPermissionApi } from '@/api/grantedPermissions'
import {
  ErrorMessage,
  ListPagination,
  SortableTableHead,
  type SortDirection,
} from '@/components/common'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePagination } from '@/composables/usePagination'
import { daysUntil, getGrantedStatus } from '@/lib/permissionStatus'

const { data, error, isPending, refetch } = useQuery({
  queryKey: ['granted-permissions'],
  queryFn: grantedPermissionApi.list,
})
const rows = computed(() =>
  (data.value ?? []).map((permission) => ({
    ...permission,
    status: getGrantedStatus(permission),
  })),
)

/** 상태 정렬 방향. 정렬하기 전에는 받은 순서 그대로 표시 */
const sortDirection = ref<SortDirection>()
const sortedRows = computed(() => {
  if (!sortDirection.value) return rows.value
  const sign = sortDirection.value === 'ascending' ? 1 : -1
  // 상태가 같으면 종료일 순
  return [...rows.value].sort(
    (a, b) =>
      sign * (a.status.order - b.status.order || daysUntil(a.endDate) - daysUntil(b.endDate)),
  )
})

const { page, pagedRows } = usePagination(sortedRows)
watch(sortDirection, () => (page.value = 1))

/** 체크한 권한의 id (페이지를 옮겨도 유지) */
const checked = ref<string[]>([])
/** 현재 페이지의 권한을 모두 체크했는지. 보이지 않는 권한까지 신청되지 않도록 현재 페이지만 바꿈 */
const pageIds = computed(() => pagedRows.value.map((row) => row.id))
const pageChecked = computed({
  get: () => pageIds.value.length > 0 && pageIds.value.every((id) => checked.value.includes(id)),
  set: (value) => {
    const others = checked.value.filter((id) => !pageIds.value.includes(id))
    checked.value = value ? [...others, ...pageIds.value] : others
  },
})
const pagePartlyChecked = computed(
  () => !pageChecked.value && pageIds.value.some((id) => checked.value.includes(id)),
)

/** 체크한 데이터를 채운 권한 신청 화면 */
const extendRoute = computed<RouteLocationRaw>(() => ({
  name: 'permission-request',
  query: {
    target: rows.value.filter((row) => checked.value.includes(row.id)).map((row) => row.target),
  },
}))
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">내 권한 목록</h1>
      <p class="text-muted-foreground text-sm">사용할 수 있는 데이터와 기간을 확인합니다.</p>
    </div>

    <div class="bg-background overflow-hidden rounded-xl border">
      <Table class="table-fixed">
        <TableHeader>
          <TableRow class="bg-muted/50 hover:bg-muted/50">
            <TableHead class="w-12 p-0">
              <!-- 체크박스 주변까지 눌리도록 칸 전체를 label로 사용 -->
              <label class="flex h-10 cursor-pointer items-center pl-6">
                <input
                  v-model="pageChecked"
                  type="checkbox"
                  aria-label="이 페이지 전체 선택"
                  :indeterminate="pagePartlyChecked"
                  :disabled="!rows.length"
                  class="accent-primary size-4"
                />
              </label>
            </TableHead>
            <TableHead>대상 데이터</TableHead>
            <TableHead class="w-56 max-md:hidden">사용 기간</TableHead>
            <SortableTableHead
              class="w-28"
              align="right"
              :direction="sortDirection"
              @sort="sortDirection = $event"
            >
              상태
            </SortableTableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow
            v-for="row in pagedRows"
            :key="row.id"
            :data-state="checked.includes(row.id) ? 'selected' : undefined"
          >
            <TableCell class="relative p-0">
              <label class="absolute inset-0 flex cursor-pointer items-center pl-6">
                <input
                  v-model="checked"
                  type="checkbox"
                  :value="row.id"
                  :aria-label="`${row.path.join(' / ')} 선택`"
                  class="accent-primary size-4"
                />
              </label>
            </TableCell>
            <TableCell class="py-3.5 break-words whitespace-normal">
              <span v-if="row.path.length > 1" class="text-muted-foreground">
                {{ row.path.slice(0, -1).join(' / ') }} /
              </span>
              <span class="font-medium">{{ row.path.at(-1) }}</span>
              <span class="text-muted-foreground ml-2">{{ row.dataType }}</span>
              <!-- 좁은 화면에서는 숨긴 열의 내용을 아래에 표시 -->
              <p class="text-muted-foreground mt-1 whitespace-nowrap md:hidden">
                {{ row.startDate }} ~ {{ row.endDate }}
              </p>
            </TableCell>
            <TableCell class="text-muted-foreground max-md:hidden">
              {{ row.startDate }} ~ {{ row.endDate }}
            </TableCell>
            <TableCell class="pr-6 text-right">
              <span
                class="rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap"
                :class="row.status.class"
              >
                {{ row.status.label }}
              </span>
            </TableCell>
          </TableRow>
          <TableEmpty v-if="isPending" :colspan="4">불러오는 중…</TableEmpty>
          <TableEmpty v-else-if="error" :colspan="4">
            <div class="flex flex-col items-center gap-3 text-center">
              <ErrorMessage title="권한 목록을 불러오지 못했습니다." :error="error" />
              <Button type="button" variant="outline" size="sm" @click="refetch()"
                >다시 시도</Button
              >
            </div>
          </TableEmpty>
          <TableEmpty v-else-if="!rows.length" :colspan="4">보유한 권한이 없습니다.</TableEmpty>
        </TableBody>
      </Table>
      <ListPagination v-model:page="page" :total="rows.length" inset />
      <div
        v-if="checked.length"
        class="bg-muted/50 flex items-center justify-between gap-4 border-t py-2 pr-4 pl-6"
      >
        <p role="status" class="text-sm">{{ checked.length }}개 선택됨</p>
        <div class="flex gap-2">
          <Button type="button" variant="ghost" size="sm" @click="checked = []">선택 해제</Button>
          <Button as-child size="sm">
            <RouterLink :to="extendRoute">기간 연장 신청</RouterLink>
          </Button>
        </div>
      </div>
    </div>
  </section>
</template>
