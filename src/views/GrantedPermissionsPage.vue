<script setup lang="ts">
import type { PermissionType } from '@/api/permissionRequests'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface GrantedPermission {
  id: string
  /** 최상위 항목부터 권한을 받은 데이터까지의 이름 */
  path: string[]
  /** 데이터 종류 (예: Zone, Table) */
  dataType: string
  types: PermissionType[]
  /** 사용 기간 (YYYY-MM-DD, 종료일 포함) */
  startDate: string
  endDate: string
}

// TODO: 보유 권한 조회 API가 준비되면 useQuery 조회로 교체 (지금은 샘플 데이터)
const permissions: GrantedPermission[] = [
  {
    id: 'G-3',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'],
    dataType: 'Table',
    types: ['read'],
    startDate: '2026-12-18',
    endDate: '2027-03-31',
  },
  {
    id: 'G-2',
    path: ['zone2', 'platform1', 'crm'],
    dataType: 'Database',
    types: ['read'],
    startDate: '2026-12-10',
    endDate: '2027-01-10',
  },
  {
    id: 'G-1',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'daily_sales'],
    dataType: 'Table',
    types: ['read', 'write'],
    startDate: '2026-09-01',
    endDate: '2026-11-30',
  },
]

const typeLabel: Record<PermissionType, string> = { read: '조회', write: '수정' }
const formatTypes = (types: PermissionType[]) => types.map((type) => typeLabel[type]).join(', ')

/** 만료가 이만큼 남으면 남은 날짜를 표시 */
const EXPIRING_DAYS = 30

/** 오늘(사용자 PC 시간 기준)부터 날짜까지 남은 일수. 지났으면 음수 */
function daysUntil(date: string) {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(year, month - 1, day).getTime() - today.getTime()) / 86_400_000)
}

function getStatus({ startDate, endDate }: GrantedPermission) {
  const days = daysUntil(endDate)
  if (days < 0) return { label: '만료', class: 'bg-muted text-muted-foreground' }
  if (daysUntil(startDate) > 0) return { label: '사용 예정', class: 'bg-muted text-foreground' }
  if (days <= EXPIRING_DAYS) {
    return {
      label: days ? `${days}일 남음` : '오늘 만료',
      class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    }
  }
  return {
    label: '사용 중',
    class: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  }
}

const rows = permissions.map((permission) => ({ ...permission, status: getStatus(permission) }))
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
            <TableHead class="pl-6">대상 데이터</TableHead>
            <TableHead class="w-28 max-md:hidden">권한</TableHead>
            <TableHead class="w-56 max-md:hidden">사용 기간</TableHead>
            <TableHead class="w-28 pr-6 text-right">상태</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell class="py-3.5 pl-6 break-words whitespace-normal">
              <span v-if="row.path.length > 1" class="text-muted-foreground">
                {{ row.path.slice(0, -1).join(' / ') }} /
              </span>
              <span class="font-medium">{{ row.path.at(-1) }}</span>
              <span class="text-muted-foreground ml-2">{{ row.dataType }}</span>
              <!-- 좁은 화면에서는 숨긴 열의 내용을 아래에 표시 -->
              <div class="text-muted-foreground mt-1 md:hidden">
                <p>{{ formatTypes(row.types) }}</p>
                <p class="whitespace-nowrap">{{ row.startDate }} ~ {{ row.endDate }}</p>
              </div>
            </TableCell>
            <TableCell class="max-md:hidden">{{ formatTypes(row.types) }}</TableCell>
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
    </div>
  </section>
</template>
