<script setup lang="ts">
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type PermissionStatus = 'active' | 'reject' | 'pending'

interface MyPermission {
  id: string
  /** 권한 대상 데이터 */
  target: string
  /** 권한 종류 */
  access: string
  status: PermissionStatus
  requestedAt: string
}

// TODO: 권한 조회 API가 준비되면 useQuery 조회로 교체 (지금은 샘플 데이터)
const permissions: MyPermission[] = [
  {
    id: 'P-1004',
    target: 'sales.daily_sales',
    access: '조회',
    status: 'pending',
    requestedAt: '2026-12-22',
  },
  {
    id: 'P-1003',
    target: 'sales.orders',
    access: '조회',
    status: 'active',
    requestedAt: '2026-12-18',
  },
  {
    id: 'P-1002',
    target: 'crm.customers',
    access: '수정',
    status: 'reject',
    requestedAt: '2026-12-15',
  },
  {
    id: 'P-1001',
    target: 'crm.customers',
    access: '조회',
    status: 'active',
    requestedAt: '2026-12-10',
  },
]

const statusClass: Record<PermissionStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  reject: 'bg-destructive/10 text-destructive',
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
}
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">권한 신청 현황</h1>
      <p class="text-muted-foreground text-sm">API 연결 전이라 샘플 데이터를 표시하고 있습니다.</p>
    </div>

    <div class="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-28">ID</TableHead>
            <TableHead>대상 데이터</TableHead>
            <TableHead class="w-28">권한</TableHead>
            <TableHead class="w-28">상태</TableHead>
            <TableHead class="w-32 text-right">신청일</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="permission in permissions" :key="permission.id">
            <TableCell class="font-medium">{{ permission.id }}</TableCell>
            <TableCell>{{ permission.target }}</TableCell>
            <TableCell>{{ permission.access }}</TableCell>
            <TableCell>
              <span
                class="rounded-md px-2 py-0.5 text-xs font-medium"
                :class="statusClass[permission.status]"
              >
                {{ permission.status }}
              </span>
            </TableCell>
            <TableCell class="text-muted-foreground text-right">
              {{ permission.requestedAt }}
            </TableCell>
          </TableRow>
          <TableEmpty v-if="!permissions.length" :colspan="5">보유한 권한이 없습니다.</TableEmpty>
        </TableBody>
      </Table>
    </div>
  </section>
</template>
