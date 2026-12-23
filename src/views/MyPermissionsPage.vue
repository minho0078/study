<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { computed, ref } from 'vue'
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

type PermissionStatus = 'pending' | 'active' | 'reject'

interface MyPermission {
  id: string
  /** 권한 대상 데이터. path는 최상위 항목부터 그 데이터까지의 이름 */
  targets: { path: string[]; type: string }[]
  types: PermissionType[]
  /** 사용 기간 (YYYY-MM-DD) */
  startDate: string
  endDate: string
  reason: string
  status: PermissionStatus
  requestedAt: string
}

// TODO: 권한 조회 API가 준비되면 useQuery 조회로 교체 (지금은 샘플 데이터)
const permissions: MyPermission[] = [
  {
    id: 'P-1004',
    targets: [
      { path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'], type: 'Table' },
      { path: ['zone1', 'platform1', 'commerce', 'sales', 'daily_sales'], type: 'Table' },
      { path: ['zone2'], type: 'Zone' },
    ],
    types: ['read', 'write'],
    startDate: '2026-12-23',
    endDate: '2027-01-31',
    reason: '연말 매출 분석',
    status: 'pending',
    requestedAt: '2026-12-22',
  },
  {
    id: 'P-1003',
    targets: [{ path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'], type: 'Table' }],
    types: ['read'],
    startDate: '2026-12-18',
    endDate: '2027-03-31',
    reason: '주문 현황 대시보드 제작',
    status: 'active',
    requestedAt: '2026-12-18',
  },
  {
    id: 'P-1002',
    targets: [{ path: ['zone2', 'platform1', 'crm'], type: 'Database' }],
    types: ['write'],
    startDate: '2026-12-15',
    endDate: '2027-06-30',
    reason: '고객 정보 정리',
    status: 'reject',
    requestedAt: '2026-12-15',
  },
  {
    id: 'P-1001',
    targets: [{ path: ['zone2', 'platform1', 'crm'], type: 'Database' }],
    types: ['read'],
    startDate: '2026-12-10',
    endDate: '2027-01-10',
    reason: '고객 분석',
    status: 'active',
    requestedAt: '2026-12-10',
  },
]

const typeLabel: Record<PermissionType, string> = { read: '조회', write: '수정' }
const formatTypes = (types: PermissionType[]) => types.map((type) => typeLabel[type]).join(', ')

const statusLabel: Record<PermissionStatus, string> = {
  pending: '검토 중',
  active: '승인',
  reject: '반려',
}

const statusClass: Record<PermissionStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  reject: 'bg-destructive/10 text-destructive',
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
}

const filter = ref<PermissionStatus | 'all'>('all')
const filters = computed(() => [
  { value: 'all' as const, label: '전체', count: permissions.length },
  ...(['pending', 'active', 'reject'] as const).map((status) => ({
    value: status,
    label: statusLabel[status],
    count: permissions.filter((permission) => permission.status === status).length,
  })),
])
const rows = computed(() =>
  permissions.filter(({ status }) => filter.value === 'all' || status === filter.value),
)

/** 펼쳐 둔 신청의 id */
const opened = ref<string[]>([])
function toggle(id: string) {
  opened.value = opened.value.includes(id)
    ? opened.value.filter((value) => value !== id)
    : [...opened.value, id]
}
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">권한 신청 현황</h1>
      <p class="text-muted-foreground text-sm">API 연결 전이라 샘플 데이터를 표시하고 있습니다.</p>
    </div>

    <div class="overflow-hidden rounded-xl border">
      <div role="group" aria-label="상태별로 보기" class="flex flex-wrap gap-1 border-b px-4 py-3">
        <button
          v-for="item in filters"
          :key="item.value"
          type="button"
          :aria-pressed="filter === item.value"
          class="text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground focus-visible:ring-ring/50 rounded-md px-3 py-1.5 text-sm whitespace-nowrap outline-none focus-visible:ring-3 aria-pressed:font-medium"
          @click="filter = item.value"
        >
          {{ item.label }}
          <span class="text-muted-foreground font-normal">{{ item.count }}</span>
        </button>
      </div>

      <!-- 좁은 화면에서는 대상 데이터와 상태만 보이고, 나머지는 펼친 영역에 표시 -->
      <Table class="md:table-fixed">
        <TableHeader>
          <TableRow class="bg-muted/50 hover:bg-muted/50">
            <TableHead class="pl-6">대상 데이터</TableHead>
            <TableHead class="w-28 max-md:hidden">권한</TableHead>
            <TableHead class="w-56 max-md:hidden">사용 기간</TableHead>
            <TableHead class="w-28 max-md:hidden">신청일</TableHead>
            <TableHead class="w-24 pr-6 text-right">상태</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-for="permission in rows" :key="permission.id">
            <!-- 버튼을 누른 클릭도 줄까지 전달되므로 여기서만 처리 -->
            <TableRow
              class="cursor-pointer has-aria-expanded:bg-transparent has-aria-expanded:hover:bg-muted/50"
              :class="opened.includes(permission.id) && 'border-b-0'"
              @click="toggle(permission.id)"
            >
              <TableCell class="w-full max-w-0 py-3 pl-5 md:w-auto md:max-w-none">
                <button
                  type="button"
                  :aria-expanded="opened.includes(permission.id)"
                  :aria-controls="
                    opened.includes(permission.id) ? `detail-${permission.id}` : undefined
                  "
                  class="focus-visible:ring-ring/50 flex max-w-full items-center gap-2 rounded-md py-0.5 pr-1 outline-none focus-visible:ring-3"
                >
                  <ChevronRight
                    class="size-4 shrink-0 transition-transform"
                    :class="opened.includes(permission.id) && 'rotate-90'"
                  />
                  <span class="truncate font-medium">{{ permission.targets[0]?.path.at(-1) }}</span>
                  <span v-if="permission.targets.length > 1" class="text-muted-foreground shrink-0">
                    외 {{ permission.targets.length - 1 }}개
                  </span>
                </button>
              </TableCell>
              <TableCell class="max-md:hidden">{{ formatTypes(permission.types) }}</TableCell>
              <TableCell class="text-muted-foreground max-md:hidden">
                {{ permission.startDate }} ~ {{ permission.endDate }}
              </TableCell>
              <TableCell class="text-muted-foreground max-md:hidden">
                {{ permission.requestedAt }}
              </TableCell>
              <TableCell class="pr-6 text-right">
                <span
                  class="rounded-md px-2 py-0.5 text-xs font-medium"
                  :class="statusClass[permission.status]"
                >
                  {{ statusLabel[permission.status] }}
                </span>
              </TableCell>
            </TableRow>

            <TableRow
              v-if="opened.includes(permission.id)"
              :id="`detail-${permission.id}`"
              class="hover:bg-transparent"
            >
              <TableCell :colspan="5" class="pt-0 pr-6 pb-5 pl-11 whitespace-normal">
                <ul aria-label="대상 데이터" class="divide-y rounded-md border">
                  <li
                    v-for="target in permission.targets"
                    :key="target.path.join('/')"
                    class="flex justify-between gap-3 px-3 py-2"
                  >
                    <span class="min-w-0 break-words">
                      <span v-if="target.path.length > 1" class="text-muted-foreground">
                        {{ target.path.slice(0, -1).join(' / ') }} /
                      </span>
                      <span class="font-medium">{{ target.path.at(-1) }}</span>
                    </span>
                    <span class="text-muted-foreground shrink-0">{{ target.type }}</span>
                  </li>
                </ul>
                <dl
                  class="[&_dt]:text-muted-foreground mt-3 grid grid-cols-[5rem_1fr] gap-y-1 break-words"
                >
                  <dt class="md:hidden">권한</dt>
                  <dd class="md:hidden">{{ formatTypes(permission.types) }}</dd>
                  <dt class="md:hidden">사용 기간</dt>
                  <dd class="md:hidden">{{ permission.startDate }} ~ {{ permission.endDate }}</dd>
                  <dt class="md:hidden">신청일</dt>
                  <dd class="md:hidden">{{ permission.requestedAt }}</dd>
                  <dt>신청 사유</dt>
                  <dd class="min-w-0">{{ permission.reason }}</dd>
                  <dt>신청 번호</dt>
                  <dd>{{ permission.id }}</dd>
                </dl>
              </TableCell>
            </TableRow>
          </template>
          <TableEmpty v-if="!rows.length" :colspan="5">
            {{ filter === 'all' ? '신청한 권한이 없습니다.' : '해당하는 신청이 없습니다.' }}
          </TableEmpty>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
