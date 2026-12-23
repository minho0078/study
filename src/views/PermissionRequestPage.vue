<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { z } from 'zod'
import { permissionRequestApi } from '@/api/permissionRequests'
import { findNodePath, searchApi } from '@/api/search'
import { DataTreeSelect } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const permissionTypes = [
  { value: 'read', label: '조회' },
  { value: 'write', label: '수정' },
] as const

/** 오늘 날짜 (사용자 PC 시간 기준 YYYY-MM-DD) */
function today() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const schema = z
  .object({
    targets: z.array(z.string()).min(1, '대상 데이터를 선택해 주세요.'),
    types: z.array(z.enum(['read', 'write'])).min(1, '권한 종류를 하나 이상 선택해 주세요.'),
    startDate: z
      .string()
      .min(1, '시작일을 선택해 주세요.')
      .refine((v) => !v || v >= today(), '시작일은 오늘 이후여야 합니다.'),
    endDate: z.string().min(1, '종료일을 선택해 주세요.'),
    reason: z.string().trim().min(1, '신청 사유를 입력해 주세요.'),
  })
  .refine((v) => !v.startDate || !v.endDate || v.endDate >= v.startDate, {
    path: ['endDate'],
    message: '종료일은 시작일과 같거나 이후여야 합니다.',
    // 다른 항목에 오류가 있어도 기간 오류를 함께 표시
    when: () => true,
  })

type Form = z.infer<typeof schema>

const emptyForm = (): Form => ({
  targets: [],
  types: ['read'],
  startDate: today(),
  endDate: '',
  reason: '',
})

const route = useRoute()
const router = useRouter()

// 내 권한 목록에서 기간 연장으로 들어오면 데이터(?target=)와 권한 종류(?type=)를 채움
const queryValues = (key: string) =>
  [route.query[key]].flat().filter((value): value is string => !!value)
const isExtension = computed(() => queryValues('target').length > 0)

function initialForm(): Form {
  if (!isExtension.value) return emptyForm()
  return {
    ...emptyForm(),
    targets: [...new Set(queryValues('target'))],
    types: permissionTypes
      .map((item) => item.value)
      .filter((value) => queryValues('type').includes(value)),
  }
}

const form = ref(initialForm())
// 신청을 한 번 누른 뒤부터 오류를 표시하고, 입력을 고치면 바로 갱신
const submitted = ref(false)

const errors = computed(() => {
  if (!submitted.value) return {}
  const result = schema.safeParse(form.value)
  return result.success ? {} : z.flattenError(result.error).fieldErrors
})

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

// 주소로 받은 데이터 중 트리에 없는 것(삭제된 데이터 등)은 제외
function removeUnknownTargets() {
  if (!treeData.value) return
  form.value.targets = form.value.targets.filter((id) => findNodePath(tree.value, id).length)
}
watch(treeData, removeUnknownTargets, { immediate: true })

// 같은 화면에서 주소만 바뀌면(GNB의 권한 신청을 누른 경우 등) 양식을 새로 채움
watch(
  () => JSON.stringify([queryValues('target'), queryValues('type')]),
  () => {
    if (route.name !== 'permission-request') return
    form.value = initialForm()
    submitted.value = false
    removeUnknownTargets()
  },
)

const { mutate, error, isPending } = useMutation({
  mutationFn: permissionRequestApi.create,
  onSuccess: () => {
    toast.success('권한을 신청했습니다.')
    form.value = emptyForm()
    submitted.value = false
    if (isExtension.value) router.replace({ name: 'permission-request' })
  },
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
        {{
          isExtension
            ? '기간을 연장할 데이터를 채워 두었습니다. 새 사용 기간과 사유를 입력해 주세요.'
            : '사용할 데이터와 기간, 사유를 입력해 주세요.'
        }}
      </p>
    </div>

    <form novalidate class="divide-y rounded-xl border" @submit.prevent="submit">
      <section class="grid gap-x-10 gap-y-5 p-6 md:grid-cols-[16rem_1fr]">
        <div class="space-y-1">
          <h2 class="font-semibold">데이터</h2>
          <p class="text-muted-foreground text-sm break-keep">
            필요한 데이터와 권한을 알려 주세요.
          </p>
        </div>
        <FieldGroup>
          <Field :data-invalid="!!errors.targets">
            <FieldLabel for="target">대상 데이터</FieldLabel>
            <DataTreeSelect
              id="target"
              v-model="form.targets"
              :items="tree"
              :is-loading="isTreeFetching"
              :error="treeError"
              placeholder="데이터를 선택하세요"
              :aria-invalid="!!errors.targets"
              @retry="refetchTree()"
            />
            <FieldError :errors="errors.targets" />
          </Field>

          <Field aria-labelledby="type-label" :data-invalid="!!errors.types">
            <span id="type-label" class="text-sm font-medium">권한 종류</span>
            <div class="text-foreground flex gap-6">
              <label
                v-for="item in permissionTypes"
                :key="item.value"
                class="flex items-center gap-2 text-sm"
              >
                <input
                  v-model="form.types"
                  type="checkbox"
                  name="types"
                  :aria-invalid="!!errors.types"
                  :value="item.value"
                  class="accent-primary size-4"
                />
                {{ item.label }}
              </label>
            </div>
            <p v-if="form.targets.length > 1" class="text-muted-foreground text-sm">
              선택한 데이터 {{ form.targets.length }}개에 모두 같은 권한을 신청합니다.
            </p>
            <p
              v-if="isExtension && !queryValues('type').length && !form.types.length"
              class="text-muted-foreground text-sm"
            >
              선택한 데이터의 기존 권한이 서로 달라 비워 두었습니다. 신청할 권한을 골라 주세요.
            </p>
            <FieldError :errors="errors.types" />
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
                :min="form.startDate || today()"
                :aria-invalid="!!errors.endDate"
              />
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
