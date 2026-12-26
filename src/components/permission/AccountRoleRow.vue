<script setup lang="ts">
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { toast } from 'vue-sonner'
import { accountApi, type Account } from '@/api/accounts'
import { ErrorMessage } from '@/components/common'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'

// ADMIN 관리 목록의 계정 한 줄. 버튼을 누르면 아래에 확인 내용을 펼침
const props = defineProps<{ account: Account }>()

const confirmId = useId()
const isOpen = ref(false)
const toggle = useTemplateRef('toggle')

const isAdmin = computed(() => props.account.role === 'ADMIN')
const action = computed(() => (isAdmin.value ? '해제' : '임명'))

const queryClient = useQueryClient()
const { mutate, error, isPending, reset } = useMutation({
  mutationFn: ({ id, role }: Pick<Account, 'id' | 'name' | 'role'>) => accountApi.setRole(id, role),
  onSuccess: async (_, { name, role }) => {
    toast.success(
      role === 'ADMIN'
        ? `${name} 님을 ADMIN으로 임명했습니다.`
        : `${name} 님을 ADMIN에서 해제했습니다.`,
    )
    // 목록을 다시 받을 때까지 버튼을 막아 두 번 바꾸지 않게 함
    await queryClient.invalidateQueries({ queryKey: ['accounts'] })
    isOpen.value = false
  },
})

function submit() {
  const { id, name } = props.account
  mutate({ id, name, role: isAdmin.value ? 'USER' : 'ADMIN' })
}

function setOpen(value: boolean) {
  reset()
  isOpen.value = value
}

function cancel() {
  setOpen(false)
  toggle.value?.$el.focus()
}
</script>

<template>
  <TableRow :class="isOpen && 'border-b-0'">
    <TableCell class="w-full max-w-0 py-3 pl-6 md:w-auto md:max-w-none">
      <p class="truncate font-medium">{{ account.name }}</p>
      <p class="text-muted-foreground truncate text-xs">{{ account.email }}</p>
    </TableCell>
    <TableCell class="text-muted-foreground truncate max-md:hidden">
      {{ account.department ?? '없음' }}
    </TableCell>
    <TableCell>
      <span
        class="rounded-md px-2 py-0.5 text-xs font-medium"
        :class="
          isAdmin
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : 'bg-foreground/10 text-muted-foreground'
        "
      >
        {{ account.role }}
      </span>
    </TableCell>
    <TableCell class="pr-6 text-right">
      <Button
        ref="toggle"
        type="button"
        variant="outline"
        size="sm"
        :aria-label="`${account.name} ADMIN ${action}`"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? confirmId : undefined"
        :disabled="isPending"
        @click="setOpen(!isOpen)"
      >
        {{ action }}
      </Button>
    </TableCell>
  </TableRow>

  <TableRow v-if="isOpen" :id="confirmId" class="hover:bg-transparent">
    <TableCell :colspan="4" class="px-6 pt-0 pb-4 whitespace-normal">
      <div class="bg-muted/50 space-y-3 rounded-md border p-4">
        <div class="space-y-1 break-keep">
          <p class="font-medium">
            {{ account.name }} 님을
            {{ isAdmin ? 'ADMIN에서 해제할까요?' : 'ADMIN으로 임명할까요?' }}
          </p>
          <p class="text-muted-foreground">
            {{
              isAdmin
                ? '권한 신청을 승인하거나 반려할 수 없게 되고, 다시 USER로 권한을 신청할 수 있습니다.'
                : '모든 사용자의 권한 신청을 승인하거나 반려할 수 있게 되고, 직접 권한을 신청하는 화면은 볼 수 없게 됩니다.'
            }}
          </p>
        </div>
        <ErrorMessage v-if="error" title="역할을 바꾸지 못했습니다." :error="error" />
        <div class="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" :disabled="isPending" @click="cancel">
            취소
          </Button>
          <Button
            type="button"
            size="sm"
            :variant="isAdmin ? 'destructive' : 'default'"
            :disabled="isPending"
            @click="submit"
          >
            {{ isPending ? '처리하는 중…' : isAdmin ? '해제하기' : '임명하기' }}
          </Button>
        </div>
      </div>
    </TableCell>
  </TableRow>
</template>
