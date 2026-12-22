<script setup lang="ts">
// /sidebar/zone1/platform1/platform1-1 전용 페이지 (사이드바 메뉴 → RouterView 연결 테스트용)
import { computed, ref } from 'vue'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

type RunStatus = 'success' | 'failed' | 'running'

interface Run {
  id: string
  query: string
  database: string
  status: RunStatus
  createdAt: string
}

// 샘플 데이터
const runs: Run[] = [
  {
    id: 'Q-1042',
    query: 'SELECT status, COUNT(*) FROM orders GROUP BY status',
    database: 'project1',
    status: 'success',
    createdAt: '2026-12-21 14:32',
  },
  {
    id: 'Q-1041',
    query: "UPDATE customers SET grade = 'VIP' WHERE total_spent > 1000000",
    database: 'project2',
    status: 'running',
    createdAt: '2026-12-21 14:10',
  },
  {
    id: 'Q-1040',
    query: 'SELECT * FROM daily_sales WHERE sale_date >= CURRENT_DATE - 7',
    database: 'project3',
    status: 'success',
    createdAt: '2026-12-21 11:47',
  },
  {
    id: 'Q-1039',
    query: 'DELETE FROM order_items WHERE order_id NOT IN (SELECT id FROM orders)',
    database: 'project1',
    status: 'failed',
    createdAt: '2026-12-20 17:05',
  },
  {
    id: 'Q-1038',
    query: 'CREATE INDEX idx_customers_email ON customers (email)',
    database: 'project2',
    status: 'success',
    createdAt: '2026-12-20 09:21',
  },
]

const statusLabel: Record<RunStatus, string> = {
  success: '성공',
  failed: '실패',
  running: '실행 중',
}

const statusClass: Record<RunStatus, string> = {
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  failed: 'bg-destructive/10 text-destructive',
  running: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
}

const summary = computed(() => [
  { title: '전체 실행', value: runs.length },
  { title: '성공', value: runs.filter((r) => r.status === 'success').length },
  { title: '실패', value: runs.filter((r) => r.status === 'failed').length },
])

// 쿼리·데이터베이스·ID로 검색
const keyword = ref('')
const filteredRuns = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return runs
  return runs.filter((r) =>
    [r.id, r.query, r.database].some((field) => field.toLowerCase().includes(q)),
  )
})
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
    <div>
      <h1 class="text-lg font-semibold">쿼리 실행 기록</h1>
      <p class="text-muted-foreground text-sm">platform1에서 실행한 쿼리 기록입니다.</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <Card v-for="item in summary" :key="item.title">
        <CardHeader>
          <CardDescription>{{ item.title }}</CardDescription>
          <CardTitle class="text-2xl">{{ item.value }}건</CardTitle>
        </CardHeader>
      </Card>
    </div>

    <Input v-model="keyword" placeholder="ID · 쿼리 · 데이터베이스 검색" class="max-w-sm" />

    <div class="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-28">ID</TableHead>
            <TableHead>쿼리</TableHead>
            <TableHead class="w-32">데이터베이스</TableHead>
            <TableHead class="w-24">상태</TableHead>
            <TableHead class="w-40 text-right">실행 시각</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="run in filteredRuns" :key="run.id">
            <TableCell class="font-medium">{{ run.id }}</TableCell>
            <TableCell class="font-mono text-xs whitespace-normal break-words">{{
              run.query
            }}</TableCell>
            <TableCell>{{ run.database }}</TableCell>
            <TableCell>
              <span
                class="rounded-md px-2 py-0.5 text-xs font-medium"
                :class="statusClass[run.status]"
              >
                {{ statusLabel[run.status] }}
              </span>
            </TableCell>
            <TableCell class="text-muted-foreground text-right">{{ run.createdAt }}</TableCell>
          </TableRow>
          <TableEmpty v-if="!filteredRuns.length" :colspan="5"> 검색 결과가 없습니다. </TableEmpty>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
