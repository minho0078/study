<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import type { AdminPermissionRequest } from '@/api/adminPermissionRequests'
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
import { requestStatus } from '@/lib/permissionStatus'
import PermissionRequestInfo from './PermissionRequestInfo.vue'

// 관리자가 보는 신청 목록. actions 슬롯에 펼친 신청의 버튼 등을 넣음
const props = defineProps<{
  requests: AdminPermissionRequest[]
  /** 처리한 신청의 목록이면 true (신청일 대신 처리일과 상태를 표시) */
  processed?: boolean
  isPending: boolean
  error: Error | null
  emptyText: string
  /** 검색어나 필터. 바뀌면 첫 페이지로 돌아감 */
  conditions?: string
}>()
const emit = defineEmits<{ retry: [] }>()

const columnCount = computed(() => (props.processed ? 5 : 4))
const dateOf = (request: AdminPermissionRequest) =>
  (props.processed ? request.processedAt : request.requestedAt) ?? ''

/** 날짜 정렬 방향. 정렬하기 전에는 받은 순서 그대로 표시 */
const direction = ref<SortDirection>()
const sortedRows = computed(() => {
  if (!direction.value) return props.requests
  const sign = direction.value === 'ascending' ? 1 : -1
  return [...props.requests].sort((a, b) => sign * dateOf(a).localeCompare(dateOf(b)))
})

const { page, pagedRows } = usePagination(sortedRows)
watch([direction, () => props.conditions], () => (page.value = 1))

/** 펼쳐 둔 신청의 id */
const opened = ref<string[]>([])
function toggle(id: string) {
  opened.value = opened.value.includes(id)
    ? opened.value.filter((value) => value !== id)
    : [...opened.value, id]
}
</script>

<template>
  <!-- 좁은 화면에서 숨긴 열은 펼친 영역에 표시 -->
  <Table class="md:table-fixed">
    <TableHeader>
      <TableRow class="bg-muted/50 hover:bg-muted/50">
        <TableHead class="pl-6">대상 데이터</TableHead>
        <TableHead class="w-32" :class="processed ? 'max-md:hidden' : 'max-md:pr-6'">
          신청자
        </TableHead>
        <TableHead class="w-56 max-md:hidden">사용 기간</TableHead>
        <SortableTableHead
          class="w-28 max-md:hidden"
          :direction="direction"
          @sort="direction = $event"
        >
          {{ processed ? '처리일' : '신청일' }}
        </SortableTableHead>
        <TableHead v-if="processed" class="w-24 pr-6 text-right">상태</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <template v-for="request in pagedRows" :key="request.id">
        <!-- 버튼을 누른 클릭도 줄까지 전달되므로 여기서만 처리 -->
        <TableRow
          class="cursor-pointer has-aria-expanded:bg-transparent has-aria-expanded:hover:bg-muted/50"
          :class="opened.includes(request.id) && 'border-b-0'"
          @click="toggle(request.id)"
        >
          <TableCell class="w-full max-w-0 py-3 pl-5 md:w-auto md:max-w-none">
            <button
              type="button"
              :aria-expanded="opened.includes(request.id)"
              :aria-controls="opened.includes(request.id) ? `detail-${request.id}` : undefined"
              class="focus-visible:ring-ring/50 flex max-w-full items-center gap-2 rounded-md py-0.5 pr-1 outline-none focus-visible:ring-3"
            >
              <ChevronRight
                class="size-4 shrink-0 transition-transform"
                :class="opened.includes(request.id) && 'rotate-90'"
              />
              <span class="truncate font-medium">{{ request.targets[0]?.path.at(-1) }}</span>
              <span v-if="request.targets.length > 1" class="text-muted-foreground shrink-0">
                외 {{ request.targets.length - 1 }}개
              </span>
            </button>
          </TableCell>
          <TableCell class="max-w-32 truncate" :class="processed ? 'max-md:hidden' : 'max-md:pr-6'">
            {{ request.requester.name }}
          </TableCell>
          <TableCell class="text-muted-foreground max-md:hidden">
            {{ request.startDate }} ~ {{ request.endDate }}
          </TableCell>
          <TableCell class="text-muted-foreground max-md:hidden">{{ dateOf(request) }}</TableCell>
          <TableCell v-if="processed" class="pr-6 text-right">
            <span
              class="rounded-md px-2 py-0.5 text-xs font-medium"
              :class="requestStatus[request.status].class"
            >
              {{ requestStatus[request.status].label }}
            </span>
          </TableCell>
        </TableRow>

        <TableRow
          v-if="opened.includes(request.id)"
          :id="`detail-${request.id}`"
          class="hover:bg-transparent"
        >
          <TableCell :colspan="columnCount" class="pt-0 pr-6 pb-5 pl-11 whitespace-normal">
            <PermissionRequestInfo :request="request" :show-requested-at="processed" link-targets>
              <dt>신청자</dt>
              <dd class="min-w-0">
                {{ request.requester.name }}
                <template v-if="request.requester.department">
                  · {{ request.requester.department }}
                </template>
                <span class="text-muted-foreground"> · {{ request.requester.email }}</span>
              </dd>
              <template v-if="processed">
                <dt class="md:hidden">처리일</dt>
                <dd class="md:hidden">{{ request.processedAt }}</dd>
                <dt>처리자</dt>
                <dd class="min-w-0">{{ request.processedBy ?? '알 수 없음' }}</dd>
              </template>
              <template v-if="request.rejectReason">
                <dt>반려 사유</dt>
                <dd class="min-w-0">{{ request.rejectReason }}</dd>
              </template>
            </PermissionRequestInfo>
            <slot name="actions" :request="request" />
          </TableCell>
        </TableRow>
      </template>
      <TableEmpty v-if="isPending" :colspan="columnCount">불러오는 중…</TableEmpty>
      <TableEmpty v-else-if="error" :colspan="columnCount">
        <div class="flex flex-col items-center gap-3 text-center">
          <ErrorMessage title="신청 목록을 불러오지 못했습니다." :error="error" />
          <Button type="button" variant="outline" size="sm" @click="emit('retry')"
            >다시 시도</Button
          >
        </div>
      </TableEmpty>
      <TableEmpty v-else-if="!requests.length" :colspan="columnCount">{{ emptyText }}</TableEmpty>
    </TableBody>
  </Table>
  <ListPagination v-model:page="page" :total="requests.length" inset />
</template>
