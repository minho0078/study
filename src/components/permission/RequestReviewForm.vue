<script setup lang="ts">
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import { toast } from 'vue-sonner'
import { adminPermissionRequestApi } from '@/api/adminPermissionRequests'
import { ErrorMessage } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'

// 신청 1건을 승인하거나 반려. 반려는 사유를 입력해야 함
const props = defineProps<{ requestId: string }>()

const reasonId = useId()
const reasonInput = useTemplateRef('reasonInput')
const isRejecting = ref(false)
const reason = ref('')
const submitted = ref(false)
const isReasonMissing = computed(() => submitted.value && !reason.value.trim())

const queryClient = useQueryClient()
const { mutate, error, isPending, reset } = useMutation({
  /** 사유를 넘기면 반려, 넘기지 않으면 승인 */
  mutationFn: (rejectReason?: string) =>
    rejectReason === undefined
      ? adminPermissionRequestApi.approve(props.requestId)
      : adminPermissionRequestApi.reject(props.requestId, rejectReason),
  onSuccess: (_, rejectReason) => {
    toast.success(rejectReason === undefined ? '신청을 승인했습니다.' : '신청을 반려했습니다.')
    // 목록을 다시 받을 때까지 버튼을 막아 두 번 처리하지 않게 함
    return queryClient.invalidateQueries({ queryKey: ['admin-permission-requests'] })
  },
})

async function setRejecting(value: boolean) {
  isRejecting.value = value
  submitted.value = false
  reset()
  await nextTick()
  reasonInput.value?.focus()
}

function reject() {
  submitted.value = true
  if (isPending.value) return
  if (reason.value.trim()) mutate(reason.value.trim())
  else reasonInput.value?.focus()
}
</script>

<template>
  <div class="mt-4 space-y-3">
    <ErrorMessage v-if="error" title="처리하지 못했습니다." :error="error" />

    <form v-if="isRejecting" novalidate class="space-y-3" @submit.prevent="reject">
      <Field :data-invalid="isReasonMissing">
        <FieldLabel :for="reasonId">반려 사유</FieldLabel>
        <textarea
          :id="reasonId"
          ref="reasonInput"
          v-model="reason"
          rows="3"
          placeholder="신청한 사용자에게 보여 줄 사유를 입력하세요"
          :aria-invalid="isReasonMissing"
          class="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 bg-background w-full rounded-md border px-2.5 py-2 text-base shadow-xs outline-none focus-visible:ring-3 aria-invalid:ring-3 md:text-sm"
        />
        <FieldError v-if="isReasonMissing" :errors="['반려 사유를 입력해 주세요.']" />
      </Field>
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="isPending"
          @click="setRejecting(false)"
        >
          취소
        </Button>
        <Button type="submit" variant="destructive" size="sm" :disabled="isPending">
          {{ isPending ? '반려하는 중…' : '반려하기' }}
        </Button>
      </div>
    </form>

    <div v-else class="flex justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        :disabled="isPending"
        @click="setRejecting(true)"
      >
        반려
      </Button>
      <Button type="button" size="sm" :disabled="isPending" @click="mutate(undefined)">
        {{ isPending ? '승인하는 중…' : '승인' }}
      </Button>
    </div>
  </div>
</template>
