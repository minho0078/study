<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { z } from 'zod'
import { grantedPermissionApi } from '@/api/grantedPermissions'
import { permissionRequestApi } from '@/api/permissionRequests'
import { findNodePath, removeNestedIds, searchApi } from '@/api/search'
import { DataTreeSelect, type TreeItemStatus } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { getTreeStatus } from '@/lib/permissionStatus'

/** 오늘 날짜 (사용자 PC 시간 기준 YYYY-MM-DD) */
function today() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 사용 종료일은 시작일로부터 최소 7일 뒤, 최대 365일 뒤까지 */
const MIN_DAYS = 7
const MAX_DAYS = 365

/** 날짜(YYYY-MM-DD)에 일수를 더함. 시간대 영향을 받지 않도록 UTC로만 계산 */
function addDays(date: string, days: number) {
  const time = Date.parse(date)
  return Number.isNaN(time) ? '' : new Date(time + days * 86_400_000).toISOString().slice(0, 10)
}
const isEndDateInRange = (startDate: string, endDate: string) =>
  endDate >= addDays(startDate, MIN_DAYS) && endDate <= addDays(startDate, MAX_DAYS)

const schema = z
  .object({
    targets: z.array(z.string()).min(1, '대상 데이터를 선택해 주세요.'),
    startDate: z
      .string()
      .min(1, '시작일을 선택해 주세요.')
      .refine((v) => !v || v >= today(), '시작일은 오늘 이후여야 합니다.'),
    endDate: z.string().min(1, '종료일을 선택해 주세요.'),
    reason: z.string().trim().min(1, '신청 사유를 입력해 주세요.'),
  })
  .refine((v) => !v.startDate || !v.endDate || isEndDateInRange(v.startDate, v.endDate), {
    path: ['endDate'],
    message: `종료일은 시작일 ${MIN_DAYS}일 뒤부터 ${MAX_DAYS}일 뒤까지 선택할 수 있습니다.`,
    // 다른 항목에 오류가 있어도 기간 오류를 함께 표시
    when: () => true,
  })

type Form = z.infer<typeof schema>

const emptyForm = (): Form => ({
  targets: [],
  startDate: today(),
  endDate: '',
  reason: '',
})

const route = useRoute()
const router = useRouter()

// 내 권한 목록에서 기간 연장으로 들어오면 데이터(?target=)를 채움
const queryTargets = computed(() => [
  ...new Set([route.query.target].flat().filter((value): value is string => !!value)),
])
const isExtension = computed(() => queryTargets.value.length > 0)

// 권한 신청 현황에서 재신청으로 들어오면 이전 신청(?reapply=신청 번호)의 내용을 채움
const reapplyId = computed(() => String([route.query.reapply].flat()[0] ?? ''))

const initialForm = (): Form => ({ ...emptyForm(), targets: [...queryTargets.value] })

const form = ref(initialForm())
/** 고를 수 있는 종료일 범위 (시작일이 비어 있으면 오늘 기준) */
const endDateRange = computed(() => {
  const startDate = form.value.startDate || today()
  return { min: addDays(startDate, MIN_DAYS), max: addDays(startDate, MAX_DAYS) }
})
// 신청을 한 번 누른 뒤부터 오류를 표시하고, 입력을 고치면 바로 갱신
const submitted = ref(false)

const errors = computed(() => {
  if (!submitted.value) return {}
  const result = schema.safeParse(form.value)
  return result.success ? {} : z.flattenError(result.error).fieldErrors
})

const { data: previous, error: previousError } = useQuery({
  queryKey: ['permission-requests', reapplyId],
  queryFn: () => permissionRequestApi.get(reapplyId.value),
  enabled: () => !!reapplyId.value,
  // 입력하는 동안 다시 조회해 양식을 덮어쓰지 않게 함
  staleTime: Infinity,
})

function fillFromPrevious() {
  const request = previous.value
  if (!request || request.id !== reapplyId.value) return
  // 지난 날짜로는 신청할 수 없으므로 시작일은 오늘로 바꾸고, 종료일이 가능한 기간을 벗어나면 비워 둠
  const startDate = request.startDate >= today() ? request.startDate : today()
  form.value = {
    targets: request.targets.map((target) => target.id),
    startDate,
    endDate: isEndDateInRange(startDate, request.endDate) ? request.endDate : '',
    reason: request.reason,
  }
  cleanTargets()
}

// 대상 데이터 트리 (에스테이트 탐색의 전체 트리와 같은 조회)
const {
  data: treeData,
  error: treeError,
  isFetching: isTreeFetching,
  refetch: refetchTree,
} = useQuery({
  queryKey: ['search', ''],
  queryFn: () => searchApi.search(''),
})
const tree = computed(() => treeData.value?.tree ?? [])

// 이미 갖고 있거나 신청해 둔 데이터는 상태를 표시하고 고르지 못하게 함
const granted = useQuery({ queryKey: ['granted-permissions'], queryFn: grantedPermissionApi.list })
const requests = useQuery({
  queryKey: ['permission-requests'],
  queryFn: permissionRequestApi.list,
})
const isAccessLoading = computed(() => granted.isPending.value || requests.isPending.value)
const accessError = computed(() => granted.error.value ?? requests.error.value)

/** 기간 연장·재신청으로 채운 데이터. 이미 권한이 있어도 신청할 수 있음 */
const prefilledIds = computed(() => {
  const request = previous.value?.id === reapplyId.value ? previous.value : undefined
  return new Set([...queryTargets.value, ...(request?.targets.map((item) => item.id) ?? [])])
})

const itemStatus = computed(() => {
  const pendingIds = (requests.data.value ?? [])
    .filter((request) => request.status === 'pending')
    .flatMap((request) => request.targets.map((item) => item.id))
  const status = getTreeStatus(tree.value, granted.data.value ?? [], pendingIds)
  return new Map<string, TreeItemStatus>(
    [...status].map(([id, badge]) => [id, { ...badge, disabled: !prefilledIds.value.has(id) }]),
  )
})

// 미리 채운 데이터 중 트리에 없는 것(삭제된 데이터 등)과 상위 데이터에 포함되는 것은 제외
function cleanTargets() {
  if (!treeData.value) return
  const known = form.value.targets.filter((id) => findNodePath(tree.value, id).length)
  form.value.targets = removeNestedIds(tree.value, known)
}
watch(treeData, cleanTargets, { immediate: true })
watch(previous, fillFromPrevious, { immediate: true })

// 같은 화면에서 주소만 바뀌면(GNB의 권한 신청을 누른 경우 등) 양식을 새로 채움
watch(
  () => JSON.stringify([queryTargets.value, reapplyId.value]),
  () => {
    if (route.name !== 'permission-request') return
    form.value = initialForm()
    submitted.value = false
    cleanTargets()
    fillFromPrevious()
  },
)

const queryClient = useQueryClient()
const { mutate, error, isPending } = useMutation({
  mutationFn: permissionRequestApi.create,
  onSuccess: () => {
    toast.success('권한을 신청했습니다.')
    // 방금 신청한 데이터가 검토 중으로 표시되도록 신청 내역을 다시 조회
    queryClient.invalidateQueries({ queryKey: ['permission-requests'], exact: true })
    form.value = emptyForm()
    submitted.value = false
    if (isExtension.value || reapplyId.value) router.replace({ name: 'permission-request' })
  },
})

const description = computed(() => {
  if (previous.value && previous.value.id === reapplyId.value) {
    return '이전에 신청한 내용을 채워 두었습니다. 내용을 확인하고 다시 신청해 주세요.'
  }
  if (isExtension.value) {
    return '기간을 연장할 데이터를 채워 두었습니다. 새 사용 기간과 사유를 입력해 주세요.'
  }
  return '사용할 데이터와 기간, 사유를 입력해 주세요.'
})

function submit() {
  if (isPending.value) return
  submitted.value = true
  const result = schema.safeParse(form.value)
  if (result.success) mutate(result.data)
}
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">권한 신청</h1>
      <p class="text-muted-foreground text-sm">
        {{ description }}
      </p>
      <p v-if="reapplyId && previousError" role="alert" class="text-destructive text-sm">
        이전 신청 내용을 불러오지 못했습니다. {{ previousError.message }}
      </p>
    </div>

    <form novalidate class="divide-y rounded-xl border" @submit.prevent="submit">
      <section class="grid gap-x-10 gap-y-5 p-6 md:grid-cols-[16rem_1fr]">
        <div class="space-y-1">
          <h2 class="font-semibold">데이터</h2>
          <p class="text-muted-foreground text-sm break-keep">
            권한이 필요한 데이터를 골라 주세요.
          </p>
        </div>
        <FieldGroup>
          <Field :data-invalid="!!errors.targets">
            <FieldLabel for="target">대상 데이터</FieldLabel>
            <DataTreeSelect
              id="target"
              v-model="form.targets"
              :items="isAccessLoading ? [] : tree"
              :item-status="itemStatus"
              :is-loading="isTreeFetching || isAccessLoading"
              :error="treeError"
              placeholder="데이터를 선택하세요"
              :aria-invalid="!!errors.targets"
              @retry="refetchTree()"
            />
            <p v-if="accessError" role="alert" class="text-destructive text-sm">
              이미 갖고 있거나 신청한 데이터를 확인하지 못했습니다. {{ accessError.message }}
            </p>
            <FieldError :errors="errors.targets" />
          </Field>
        </FieldGroup>
      </section>
      <section class="grid gap-x-10 gap-y-5 p-6 md:grid-cols-[16rem_1fr]">
        <div class="space-y-1">
          <h2 class="font-semibold">사용 기간</h2>
          <p class="text-muted-foreground text-sm break-keep">필요한 기간만큼만 신청해 주세요.</p>
        </div>
        <FieldGroup>
          <div class="grid items-start gap-4 sm:grid-cols-2">
            <Field :data-invalid="!!errors.startDate">
              <FieldLabel for="start-date">사용 시작일</FieldLabel>
              <Input
                id="start-date"
                v-model="form.startDate"
                type="date"
                :min="today()"
                :aria-invalid="!!errors.startDate"
              />
              <FieldError :errors="errors.startDate" />
            </Field>
            <Field :data-invalid="!!errors.endDate">
              <FieldLabel for="end-date">사용 종료일</FieldLabel>
              <Input
                id="end-date"
                v-model="form.endDate"
                type="date"
                :min="endDateRange.min"
                :max="endDateRange.max"
                :aria-invalid="!!errors.endDate"
                aria-describedby="end-date-hint"
              />
              <p id="end-date-hint" class="text-muted-foreground text-sm">
                {{ endDateRange.min }} ~ {{ endDateRange.max }} 중 선택
              </p>
              <FieldError :errors="errors.endDate" />
            </Field>
          </div>
        </FieldGroup>
      </section>
      <section class="grid gap-x-10 gap-y-5 p-6 md:grid-cols-[16rem_1fr]">
        <div class="space-y-1">
          <h2 class="font-semibold">신청 사유</h2>
          <p class="text-muted-foreground text-sm break-keep">
            승인 담당자가 검토할 때 참고합니다.
          </p>
        </div>
        <FieldGroup>
          <Field :data-invalid="!!errors.reason">
            <!-- 왼쪽 구역 제목과 같은 이름이라 화면에는 숨김 -->
            <FieldLabel for="reason" class="sr-only">신청 사유</FieldLabel>
            <textarea
              id="reason"
              v-model="form.reason"
              rows="5"
              placeholder="데이터를 사용하는 목적을 입력하세요"
              :aria-invalid="!!errors.reason"
              class="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 w-full rounded-md border bg-transparent px-2.5 py-2 text-base shadow-xs outline-none focus-visible:ring-3 aria-invalid:ring-3 md:text-sm"
            />
            <FieldError :errors="errors.reason" />
          </Field>
        </FieldGroup>
      </section>
      <div class="bg-muted/50 flex flex-wrap items-center justify-end gap-4 rounded-b-xl px-6 py-4">
        <p v-if="error" role="alert" class="text-destructive text-sm">
          신청하지 못했습니다. {{ error.message }}
        </p>

        <Button type="submit" :disabled="isPending">
          {{ isPending ? '신청 중…' : '신청' }}
        </Button>
      </div>
    </form>
  </section>
</template>
