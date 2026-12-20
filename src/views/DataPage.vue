<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import VirtualList, { type VisibleRangeInfo } from '@/components/VirtualList.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useJsonSource } from '@/composables/useJsonSource'
import { useParquetSource } from '@/composables/useParquetSource'
import { FULL_JSON_MB, PARQUET_FILE_MB, TOTAL, rows as makeRows } from '@/demo/salesData'
import { SALES_COLUMNS, SalesRow, type SalesRow as SalesRowType } from '@/schemas/sales'

type SourceMode = 'json' | 'parquet'
type FlowStep = 'scroll' | 'virtual' | 'cache' | 'source' | 'draw'

interface LogEntry {
  id: number
  kind: string
  network: boolean
  code?: string
  title?: string
  details: string[]
}

const CHUNK_SIZE = 1000
const LATENCY_OPTIONS = [0, 150, 500] as const
const encoder = new TextEncoder()
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function formatBytes(n: number) {
  return n >= 1_048_576 ? `${(n / 1_048_576).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`
}

const mode = ref<SourceMode>('json')
const latency = ref<number>(150)
const receivedBytes = ref(0)
const requestCount = ref(0)

const visibleRange = ref<VisibleRangeInfo>({
  startIndex: -1,
  endIndex: -1,
  renderedCount: 0,
})

const rawJsonText = ref('JSON 경로에서 스크롤하면 마지막 응답이 여기에 표시됩니다.')
const rawParquetHeader = ref('Parquet 경로를 누르면 파일 정보가 여기에 표시됩니다.')
const rawParquetLastRow = ref('')

const rawParquetText = computed(() =>
  rawParquetLastRow.value
    ? `${rawParquetHeader.value}\n\n${rawParquetLastRow.value}`
    : rawParquetHeader.value,
)

const logs = ref<LogEntry[]>([])
let nextLogId = 1

function pushLog(entry: Omit<LogEntry, 'id'>) {
  logs.value.unshift({ id: nextLogId++, ...entry })
  if (logs.value.length > 80) {
    logs.value.length = 80
  }
}

const activeSteps = reactive<Record<FlowStep, boolean>>({
  scroll: false,
  virtual: false,
  cache: false,
  source: false,
  draw: false,
})
const stepTimers = new Map<FlowStep, ReturnType<typeof setTimeout>>()

function pulse(step: FlowStep) {
  activeSteps[step] = true
  const prev = stepTimers.get(step)
  if (prev) clearTimeout(prev)
  stepTimers.set(
    step,
    setTimeout(() => {
      activeSteps[step] = false
    }, 700),
  )
}

const freshChunks = reactive(new Set<string>())
const freshTimers = new Set<ReturnType<typeof setTimeout>>()

function markFreshChunk(targetMode: SourceMode, chunkIndex: number) {
  const key = `${targetMode}:${chunkIndex}`
  freshChunks.add(key)
  const timer = setTimeout(() => {
    freshChunks.delete(key)
    freshTimers.delete(timer)
  }, 600)
  freshTimers.add(timer)
}

function isFreshRow(index: number) {
  return freshChunks.has(`${mode.value}:${Math.floor(index / CHUNK_SIZE)}`)
}

// 1) JSON 소스: 백엔드가 없는 데모 환경에서도 동작하도록 페이지 응답을 생성해 넘긴다
const jsonSource = useJsonSource<SalesRowType>(
  '/sales',
  {},
  {
    chunkSize: CHUNK_SIZE,
    onCacheMiss: () => {
      pulse('cache')
      pulse('source')
    },
    onChunkLoaded: (chunkIndex) => {
      markFreshChunk('json', chunkIndex)
      pulse('draw')
    },
    onError: (err) => {
      pushLog({
        kind: '오류',
        network: false,
        details: [err instanceof Error ? err.message : String(err)],
      })
    },
    fetcher: async (_path, params) => {
      const { offset, limit } = params
      const url = `GET /api/sales?offset=${offset}&limit=${limit}`
      const t0 = performance.now()
      if (latency.value > 0) await sleep(latency.value)

      const generated = makeRows(offset, Math.min(offset + limit, TOTAL))
      const body = JSON.stringify({ total: TOTAL, rows: generated })
      const bytes = encoder.encode(body).length
      receivedBytes.value += bytes
      requestCount.value++

      const parsed = JSON.parse(body) as { total: number; rows: SalesRowType[] }
      const elapsed = Math.round(performance.now() - t0)

      pushLog({
        kind: 'JSON',
        network: true,
        code: url,
        details: [
          `${parsed.rows.length.toLocaleString()}행 · ${formatBytes(bytes)} · ${elapsed}ms`,
        ],
      })

      if (limit > 0) {
        const preview = {
          total: parsed.total,
          rows: [
            ...parsed.rows.slice(0, 3),
            ...(parsed.rows.length > 3 ? [`… ${parsed.rows.length - 3}행 더`] : []),
          ],
        }
        rawJsonText.value = `${url}\n\n${JSON.stringify(preview, null, 2)}\n\n크기 ${bytes.toLocaleString()}바이트`
      }

      return parsed
    },
  },
)

// 2) Parquet 소스: public/sales.parquet에 실제 HTTP Range 요청을 보낸다
const parquetUrl = `${import.meta.env.BASE_URL}sales.parquet`

const parquetSource = useParquetSource(parquetUrl, SalesRow, SALES_COLUMNS, {
  chunkSize: CHUNK_SIZE,
  initialFetchSize: 32_768,
  delayMs: () => latency.value,
  onCacheMiss: () => {
    pulse('cache')
    pulse('source')
  },
  onChunkLoaded: (chunkIndex) => {
    markFreshChunk('parquet', chunkIndex)
    pulse('draw')
  },
  onError: (err) => {
    pushLog({
      kind: '오류',
      network: false,
      details: [err instanceof Error ? err.message : String(err)],
    })
  },
  onRangeRequest: (start, end) => {
    receivedBytes.value += end - start
    requestCount.value++
  },
  onMetadataReady: ({ byteLength, magicHex, magicAscii, metadata, ranges }) => {
    const first = ranges[0]
    if (first) {
      pushLog({
        kind: 'Parquet',
        network: true,
        code: `Range: bytes=${first.start}-${first.end - 1}`,
        details: [`파일 끝 메타데이터 · ${formatBytes(first.end - first.start)}`],
      })
    }

    const rg = metadata.row_groups
    const firstGroup = rg[0]
    const codec = firstGroup?.columns[0]?.meta_data?.codec ?? '-'
    const schemaLines = metadata.schema
      .slice(1)
      .map(
        (c) =>
          `  ${c.name.padEnd(8)} ${c.type ?? ''}${c.converted_type ? ` (${c.converted_type})` : ''}`,
      )
      .join('\n')

    rawParquetHeader.value = [
      `sales.parquet  ${byteLength.toLocaleString()}바이트`,
      `매직 바이트   ${magicHex}  = "${magicAscii}"`,
      `전체 행       ${Number(metadata.num_rows).toLocaleString()}`,
      `row group     ${rg.length}개 × ${Number(firstGroup?.num_rows ?? 0).toLocaleString()}행`,
      `압축          ${codec}`,
      `컬럼\n${schemaLines}`,
    ].join('\n')
  },
  onChunkDecoded: ({
    start,
    end,
    durationMs,
    rowGroupIndex,
    ranges,
    firstRawRow,
    firstParsedRow,
  }) => {
    const rangeLines = ranges.length
      ? ranges.map(({ start: s, end: e }) => `Range: bytes=${s}-${e - 1} (${formatBytes(e - s)})`)
      : ['네트워크 요청 없음 · 이미 받은 row group에서 디코딩']

    pushLog({
      kind: 'Parquet',
      network: ranges.length > 0,
      code: `parquetReadObjects ${start.toLocaleString()}~${(end - 1).toLocaleString()}행`,
      title: `row group ${rowGroupIndex} · ${durationMs}ms`,
      details: rangeLines,
    })

    if (firstRawRow && firstParsedRow) {
      const rawAmount = firstRawRow.amount as unknown
      rawParquetLastRow.value = [
        `마지막으로 읽은 행 (${start.toLocaleString()}번째부터)`,
        `  디코딩 그대로  amount: ${String(rawAmount)}n  (${typeof rawAmount})`,
        `  변환 후        amount: ${firstParsedRow.amount}  (${typeof firstParsedRow.amount})`,
        `  ${JSON.stringify(firstParsedRow)}`,
      ].join('\n')
    }
  },
})

const activeSource = computed(() => (mode.value === 'json' ? jsonSource : parquetSource))
const cachedChunkCount = computed(() => activeSource.value.cachedChunkCount.value)

const sourceStepMeta = computed(() =>
  mode.value === 'json'
    ? { name: 'useJsonSource', sub: '페이지 API 호출 + Zod 응답 검증' }
    : { name: 'useParquetSource', sub: 'hyparquet로 필요한 부분만 HTTP Range 요청' },
)

const flowSteps = computed(() => [
  { key: 'scroll' as const, num: 1, title: '스크롤', sub: '사용자가 목록을 움직임' },
  {
    key: 'virtual' as const,
    num: 2,
    title: 'VirtualList',
    sub: '보이는 행 번호만 계산 (TanStack Virtual)',
  },
  {
    key: 'cache' as const,
    num: 3,
    title: '청크 캐시 확인',
    sub: '1,000행 단위 · TanStack Query',
  },
  {
    key: 'source' as const,
    num: 4,
    title: sourceStepMeta.value.name,
    sub: sourceStepMeta.value.sub,
  },
  {
    key: 'draw' as const,
    num: 5,
    title: '행 도착 · 다시 그림',
    sub: 'getRow로 꺼내 화면에 표시',
  },
])

const visibleRangeLabel = computed(() => {
  const total = activeSource.value.total.value
  const { startIndex, endIndex } = visibleRange.value
  if (total <= 0 || startIndex < 0 || endIndex < 0) return '보이는 행 -'
  return `보이는 행 ${(startIndex + 1).toLocaleString()}~${(endIndex + 1).toLocaleString()} / ${total.toLocaleString()}`
})

type SalesVirtualListInstance = {
  scrollToIndex: (index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto' }) => void
  loadVisible: () => void
}

const listRef = ref<SalesVirtualListInstance | null>(null)

function onListVisibleChange(info: VisibleRangeInfo) {
  visibleRange.value = info
  pulse('virtual')
}

async function selectMode(next: SourceMode) {
  mode.value = next
  pulse('source')
  const target = next === 'json' ? jsonSource : parquetSource
  try {
    await target.init()
    listRef.value?.loadVisible()
  } catch (err) {
    pushLog({
      kind: '오류',
      network: false,
      details: [err instanceof Error ? err.message : String(err)],
    })
  }
}

function jumpTo(index: number, align: 'start' | 'end') {
  const total = activeSource.value.total.value
  if (total <= 0) return
  listRef.value?.scrollToIndex(Math.min(Math.max(0, index), total - 1), { align })
}

function clearCaches() {
  jsonSource.clearCache()
  parquetSource.clearCache()
  pushLog({
    kind: '캐시',
    network: false,
    details: ['TanStack Query 청크 캐시를 비웠습니다'],
  })
  listRef.value?.loadVisible()
}

const codeMapRows = [
  {
    demo: '목록과 보이는 행 계산',
    file: 'src/components/VirtualList.vue',
    note: '@tanstack/vue-virtual의 useVirtualizer와 VueUse 디바운스로 보이는 행만 렌더링합니다.',
  },
  {
    demo: '1,000행 청크 캐시',
    file: 'src/composables/useChunkedRows.ts',
    note: 'TanStack Query(fetchQuery)가 중복 요청 합치기와 gcTime 메모리 정리를 담당합니다.',
  },
  {
    demo: 'GET /api/sales 로그',
    file: 'src/composables/useJsonSource.ts',
    note: '기본은 공통 Axios(src/api/http.ts)를 호출하며, 이 화면에서는 백엔드 없이 모의 응답 함수를 주입했습니다.',
  },
  {
    demo: 'Range: bytes 로그',
    file: 'src/composables/useParquetSource.ts',
    note: 'public/sales.parquet에 실제 HTTP Range 요청을 보내 필요한 row group만 읽고 Zod로 검증합니다.',
  },
]

onMounted(() => {
  void selectMode('json')
})

onBeforeUnmount(() => {
  for (const timer of stepTimers.values()) clearTimeout(timer)
  for (const timer of freshTimers) clearTimeout(timer)
})
</script>

<template>
  <section class="space-y-6">
    <!-- 헤더 -->
    <header class="space-y-1.5">
      <h1 class="text-2xl font-semibold tracking-tight">같은 데이터, 두 경로, 화면은 하나</h1>
      <p class="text-muted-foreground max-w-3xl text-sm leading-relaxed">
        10만 행 매출 데이터를 <strong class="text-foreground font-medium">JSON API</strong>와
        <strong class="text-foreground font-medium">Parquet 파일</strong> 두 경로로 불러와
        <code class="bg-muted rounded px-1.5 py-0.5 text-xs">VirtualList</code> 하나로 그립니다.
        스크롤하면 어떤 요청이 나가고 몇 바이트가 오가는지 오른쪽 로그에 바로 보입니다.
      </p>
      <p class="text-muted-foreground text-xs">
        예제 데이터: 매장 미주네·숲속 · 2026년 1월 1일~12월 19일 · 상품 8종 (100,000행)
      </p>
    </header>

    <!-- 주요 수치 -->
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card class="py-4">
        <CardContent class="space-y-1">
          <div class="text-2xl font-semibold tabular-nums">{{ FULL_JSON_MB }}</div>
          <p class="text-muted-foreground text-xs">전체를 JSON으로 받으면</p>
        </CardContent>
      </Card>
      <Card class="py-4">
        <CardContent class="space-y-1">
          <div class="text-2xl font-semibold tabular-nums">{{ PARQUET_FILE_MB }}</div>
          <p class="text-muted-foreground text-xs">같은 데이터의 Parquet 파일</p>
        </CardContent>
      </Card>
      <Card class="py-4">
        <CardContent class="space-y-1">
          <div class="text-2xl font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
            {{ formatBytes(receivedBytes) }}
          </div>
          <p class="text-muted-foreground text-xs">지금까지 실제로 받은 양</p>
        </CardContent>
      </Card>
      <Card class="py-4">
        <CardContent class="space-y-1">
          <div class="text-2xl font-semibold tabular-nums">{{ requestCount }}회</div>
          <p class="text-muted-foreground text-xs">
            네트워크 요청 · 캐시된 청크
            <span class="text-foreground font-medium tabular-nums">{{ cachedChunkCount }}</span>개
          </p>
        </CardContent>
      </Card>
    </div>

    <!-- 컨트롤 바 -->
    <div class="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="데이터 경로"
        class="bg-muted inline-flex items-center gap-1 rounded-lg p-1"
      >
        <Button
          size="sm"
          :variant="mode === 'json' ? 'default' : 'ghost'"
          :aria-pressed="mode === 'json'"
          @click="selectMode('json')"
        >
          JSON 경로
        </Button>
        <Button
          size="sm"
          :variant="mode === 'parquet' ? 'default' : 'ghost'"
          :aria-pressed="mode === 'parquet'"
          @click="selectMode('parquet')"
        >
          Parquet 경로
        </Button>
      </div>

      <Button size="sm" variant="outline" @click="jumpTo(0, 'start')">맨 위</Button>
      <Button size="sm" variant="outline" @click="jumpTo(49_999, 'start')">5만 번째 행으로</Button>
      <Button size="sm" variant="outline" @click="jumpTo(TOTAL - 1, 'end')">끝으로</Button>
      <Button size="sm" variant="outline" @click="clearCaches">캐시 비우기</Button>

      <label class="text-muted-foreground ml-auto flex items-center gap-2 text-xs">
        <span>네트워크 지연</span>
        <select
          v-model.number="latency"
          class="border-input bg-background text-foreground h-8 rounded-md border px-2.5 text-xs"
        >
          <option v-for="ms in LATENCY_OPTIONS" :key="ms" :value="ms">{{ ms }}ms</option>
        </select>
      </label>
    </div>

    <!-- 메인 데모 영역: 가상 스크롤 목록 + 실시간 흐름/로그 -->
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <!-- 가상 스크롤 테이블 -->
      <div class="bg-card overflow-hidden rounded-xl border">
        <div
          class="bg-muted/60 text-muted-foreground grid h-10 grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_5.5rem] items-center gap-2 border-b px-3 text-xs font-medium sm:grid-cols-[5.5rem_7rem_minmax(0,1fr)_minmax(0,1.3fr)_3.5rem_6.5rem]"
        >
          <span class="text-right">#</span>
          <span>날짜</span>
          <span>매장</span>
          <span class="hidden sm:inline">상품</span>
          <span class="hidden text-right sm:inline">수량</span>
          <span class="text-right">금액</span>
        </div>

        <VirtualList
          ref="listRef"
          :source="activeSource"
          :row-height="40"
          :overscan="8"
          :debounce-ms="120"
          aria-label="매출 목록 (가상 스크롤)"
          @scroll="pulse('scroll')"
          @visible-change="onListVisibleChange"
        >
          <template #default="{ row, index }">
            <div
              v-if="row"
              :class="[
                'grid h-10 grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_5.5rem] items-center gap-2 border-b px-3 text-sm tabular-nums transition-colors duration-700 sm:grid-cols-[5.5rem_7rem_minmax(0,1fr)_minmax(0,1.3fr)_3.5rem_6.5rem]',
                isFreshRow(index) ? 'bg-emerald-500/10' : '',
              ]"
            >
              <span class="text-muted-foreground text-right text-xs">
                {{ row.id.toLocaleString() }}
              </span>
              <span>{{ row.date }}</span>
              <span class="truncate">{{ row.store }}</span>
              <span class="hidden truncate sm:inline">{{ row.product }}</span>
              <span class="hidden text-right sm:inline">{{ row.qty }}</span>
              <span class="text-right font-medium">{{ row.amount.toLocaleString() }}원</span>
            </div>

            <div
              v-else
              class="text-muted-foreground grid h-10 grid-cols-[4.5rem_6.5rem_minmax(0,1fr)_5.5rem] items-center gap-2 border-b px-3 text-xs tabular-nums sm:grid-cols-[5.5rem_7rem_minmax(0,1fr)_minmax(0,1.3fr)_3.5rem_6.5rem]"
            >
              <span class="text-right">{{ (index + 1).toLocaleString() }}</span>
              <Skeleton class="h-3 w-20" />
              <Skeleton class="h-3 w-14" />
              <Skeleton class="hidden h-3 w-20 sm:block" />
              <Skeleton class="ml-auto hidden h-3 w-6 sm:block" />
              <Skeleton class="ml-auto h-3 w-14" />
            </div>
          </template>
        </VirtualList>

        <div class="text-muted-foreground flex justify-between border-t px-3 py-2 text-xs">
          <span>{{ visibleRangeLabel }}</span>
          <span>화면에 그린 행 {{ visibleRange.renderedCount }}개</span>
        </div>
      </div>

      <!-- 우측: 흐름 단계 + 요청 로그 -->
      <aside class="flex flex-col gap-4">
        <Card class="py-4">
          <CardHeader class="pb-2">
            <CardTitle class="text-base">지금 일어나는 일</CardTitle>
          </CardHeader>
          <CardContent>
            <ol class="grid gap-1.5">
              <li
                v-for="step in flowSteps"
                :key="step.key"
                :class="[
                  'grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-2.5 rounded-lg border px-2.5 py-2 text-sm transition-colors duration-200',
                  activeSteps[step.key]
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'bg-card border-border',
                ]"
              >
                <span
                  :class="[
                    'grid size-7 place-items-center rounded-full text-xs font-semibold transition-colors',
                    activeSteps[step.key]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-muted text-muted-foreground',
                  ]"
                >
                  {{ step.num }}
                </span>
                <div class="min-w-0">
                  <div class="font-medium leading-tight">{{ step.title }}</div>
                  <div class="text-muted-foreground truncate text-xs">{{ step.sub }}</div>
                </div>
              </li>
            </ol>
          </CardContent>
        </Card>

        <Card class="py-4">
          <CardHeader class="pb-2">
            <CardTitle class="text-base">요청 로그</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              aria-live="polite"
              class="bg-muted/20 h-72 divide-y overflow-auto rounded-lg border text-xs"
            >
              <div v-if="!logs.length" class="text-muted-foreground p-3">
                목록을 스크롤하거나 경로를 전환하면 요청 내역이 기록됩니다.
              </div>
              <div v-for="item in logs" :key="item.id" class="space-y-0.5 px-3 py-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    :class="[
                      'inline-block rounded px-1.5 py-0.5 text-[11px] font-medium',
                      item.network ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground',
                    ]"
                  >
                    {{ item.kind }}
                  </span>
                  <code v-if="item.code" class="font-mono text-xs">{{ item.code }}</code>
                  <span v-if="item.title" class="text-muted-foreground">{{ item.title }}</span>
                </div>
                <div
                  v-for="(line, idx) in item.details"
                  :key="idx"
                  class="text-muted-foreground font-mono text-[11px]"
                >
                  {{ line }}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>

    <!-- 원본 데이터 비교 패널 -->
    <div class="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-base">JSON 응답 원본</CardTitle>
          <CardDescription>
            서버가 <code class="bg-muted rounded px-1 py-0.5 text-xs">{ total, rows }</code>를
            보내면 Zod로 겉모양만 검증하고 행은 그대로 씁니다. 키 이름이 행마다 반복되어 크기가
            큽니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre
            class="bg-muted/40 max-h-80 overflow-auto rounded-lg border p-3 font-mono text-xs leading-relaxed"
            >{{ rawJsonText }}</pre>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-base">Parquet 파일 구조</CardTitle>
          <CardDescription>
            파일 끝의 메타데이터를 먼저 읽고, 필요한 row group의 컬럼만 HTTP Range로 받습니다.
            <code class="bg-muted rounded px-1 py-0.5 text-xs">amount</code>는 int64라 BigInt로
            나와서 Zod <code class="bg-muted rounded px-1 py-0.5 text-xs">z.coerce.number()</code>로
            변환합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre
            class="bg-muted/40 max-h-80 overflow-auto rounded-lg border p-3 font-mono text-xs leading-relaxed"
            >{{ rawParquetText }}</pre>
        </CardContent>
      </Card>
    </div>

    <!-- 문서 코드와의 대응 -->
    <Card>
      <CardHeader>
        <CardTitle class="text-base">구현 가이드 파일과의 대응</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>화면에서 보이는 것</TableHead>
              <TableHead>프로젝트 파일</TableHead>
              <TableHead>역할 및 동작 방식</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="item in codeMapRows" :key="item.file">
              <TableCell class="font-medium">{{ item.demo }}</TableCell>
              <TableCell>
                <code class="bg-muted rounded px-1.5 py-0.5 text-xs">{{ item.file }}</code>
              </TableCell>
              <TableCell class="text-muted-foreground whitespace-normal">
                {{ item.note }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </section>
</template>
