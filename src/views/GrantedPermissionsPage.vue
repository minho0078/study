<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ListPagination, SortableTableHead, type SortDirection } from '@/components/common'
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

interface GrantedPermission {
  id: string
  /** 권한을 받은 데이터 (탐색 트리 항목의 id) */
  target: string
  /** 최상위 항목부터 권한을 받은 데이터까지의 이름 */
  path: string[]
  /** 데이터 종류 (예: Zone, Table) */
  dataType: string
  /** 사용 기간 (YYYY-MM-DD, 종료일 포함) */
  startDate: string
  endDate: string
}

// TODO: 보유 권한 조회 API가 준비되면 useQuery 조회로 교체 (지금은 샘플 데이터)
const permissions: GrantedPermission[] = [
  {
    id: 'G-12',
    target: 'zone1.platform1.commerce.sales.orders',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'],
    dataType: 'Table',
    startDate: '2026-12-18',
    endDate: '2027-03-31',
  },
  {
    id: 'G-11',
    target: 'zone2.platform1.crm',
    path: ['zone2', 'platform1', 'crm'],
    dataType: 'Database',
    startDate: '2026-12-10',
    endDate: '2027-01-10',
  },
  {
    id: 'G-10',
    target: 'zone1.platform1.commerce.sales.daily_sales',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'daily_sales'],
    dataType: 'Table',
    startDate: '2026-09-01',
    endDate: '2026-11-30',
  },
  {
    id: 'G-9',
    target: 'zone2.platform1.marketing.campaign.campaigns',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'campaigns'],
    dataType: 'Table',
    startDate: '2026-08-20',
    endDate: '2027-02-19',
  },
  {
    id: 'G-8',
    target: 'zone2.platform1.marketing.campaign.coupons',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'coupons'],
    dataType: 'Table',
    startDate: '2026-08-03',
    endDate: '2027-08-02',
  },
  {
    id: 'G-7',
    target: 'zone2.platform1.marketing.campaign.events',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'events'],
    dataType: 'Table',
    startDate: '2026-07-21',
    endDate: '2027-01-20',
  },
  {
    id: 'G-6',
    target: 'zone2.platform1.marketing.campaign.segments',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'segments'],
    dataType: 'Table',
    startDate: '2026-07-06',
    endDate: '2026-12-31',
  },
  {
    id: 'G-5',
    target: 'zone2.platform1.marketing.campaign.banners',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'banners'],
    dataType: 'Table',
    startDate: '2026-06-15',
    endDate: '2027-06-14',
  },
  {
    id: 'G-4',
    target: 'zone2.platform1.marketing.campaign.clicks',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'clicks'],
    dataType: 'Table',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
  },
  {
    id: 'G-3',
    target: 'zone2.platform1.marketing.campaign.impressions',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'impressions'],
    dataType: 'Table',
    startDate: '2026-05-18',
    endDate: '2027-05-17',
  },
  {
    id: 'G-2',
    target: 'zone2.platform1.marketing.campaign.signups',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'signups'],
    dataType: 'Table',
    startDate: '2026-05-04',
    endDate: '2027-05-03',
  },
  {
    id: 'G-1',
    target: 'zone2.platform1.marketing.campaign.referrals',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'referrals'],
    dataType: 'Table',
    startDate: '2026-04-13',
    endDate: '2026-10-12',
  },
]

/** 만료가 이만큼 남으면 남은 날짜를 표시 */
const EXPIRING_DAYS = 30

/** 오늘(사용자 PC 시간 기준)부터 날짜까지 남은 일수. 지났으면 음수 */
function daysUntil(date: string) {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(year, month - 1, day).getTime() - today.getTime()) / 86_400_000)
}

/** order는 상태로 정렬할 때의 순서 (먼저 확인해야 하는 상태부터) */
function getStatus({ startDate, endDate }: GrantedPermission) {
  const days = daysUntil(endDate)
  if (days < 0) return { order: 0, label: '만료', class: 'bg-foreground/10 text-muted-foreground' }
  if (daysUntil(startDate) > 0)
    return { order: 3, label: '사용 예정', class: 'bg-foreground/10 text-foreground' }
  if (days <= EXPIRING_DAYS) {
    return {
      order: 1,
      label: days ? `${days}일 남음` : '오늘 만료',
      class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    }
  }
  return {
    order: 2,
    label: '사용 중',
    class: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  }
}

const rows = permissions.map((permission) => ({ ...permission, status: getStatus(permission) }))

/** 상태 정렬 방향. 정렬하기 전에는 받은 순서 그대로 표시 */
const sortDirection = ref<SortDirection>()
const sortedRows = computed(() => {
  if (!sortDirection.value) return rows
  const sign = sortDirection.value === 'ascending' ? 1 : -1
  // 상태가 같으면 종료일 순
  return [...rows].sort(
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
  query: { target: rows.filter((row) => checked.value.includes(row.id)).map((row) => row.target) },
}))
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">내 권한 목록</h1>
      <p class="text-muted-foreground text-sm">API 연결 전이라 샘플 데이터를 표시하고 있습니다.</p>
    </div>

    <div class="overflow-hidden rounded-xl border">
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
          <TableEmpty v-if="!rows.length" :colspan="4">보유한 권한이 없습니다.</TableEmpty>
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
