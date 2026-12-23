<script setup lang="ts">
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { Trash2 } from '@lucide/vue'
import { memberApi } from '@/api/members'
import { ListPagination } from '@/components/common'
import { usePagination } from '@/composables/usePagination'
import { usePermission } from '@/composables/usePermission'
import { Button } from '@/components/ui/button'

const { can } = usePermission()
const queryClient = useQueryClient()

// 401/403은 http.ts 인터셉터가 화면 이동까지 처리함
const {
  data: members,
  error,
  isPending,
} = useQuery({
  queryKey: ['members'],
  queryFn: memberApi.list,
})

const { page, pagedRows } = usePagination(() => members.value ?? [])

// 버튼을 숨겨도 서버에서 다시 권한을 검사해야 함 (403이면 인터셉터가 처리)
const {
  mutate: remove,
  error: removeError,
  isPending: isRemoving,
} = useMutation({
  mutationFn: memberApi.remove,
  // 삭제 후 목록을 다시 조회. return하면 조회가 끝날 때까지 isRemoving이 유지됨
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] }),
})
</script>

<template>
  <section class="space-y-4">
    <h1 class="text-2xl font-semibold">회원 관리</h1>

    <p v-if="removeError" class="text-sm text-destructive">
      삭제하지 못했습니다. {{ removeError.message }}
    </p>

    <p v-if="isPending" class="text-sm text-muted-foreground">불러오는 중…</p>
    <p v-else-if="error && !members" class="text-sm text-destructive">
      목록을 불러오지 못했습니다. {{ error.message }}
    </p>

    <div v-else>
      <table class="w-full text-sm [&_:is(td,th):first-child]:pl-2">
        <thead class="border-b text-left text-muted-foreground">
          <tr>
            <th class="py-2">이름</th>
            <th>이메일</th>
            <th class="w-20"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in pagedRows" :key="m.id" class="border-b">
            <td class="py-2">{{ m.name }}</td>
            <td>{{ m.email }}</td>
            <td>
              <!-- MANAGER는 조회만, ADMIN만 삭제 버튼 보임 -->
              <Button
                v-if="can('ADMIN')"
                variant="ghost"
                size="icon"
                :disabled="isRemoving"
                @click="remove(m.id)"
              >
                <Trash2 class="size-4" />
              </Button>
            </td>
          </tr>
        </tbody>
      </table>
      <!-- 마지막 줄의 테두리와 겹치게 함 -->
      <ListPagination v-model:page="page" class="-mt-px" :total="members?.length ?? 0" />
    </div>
  </section>
</template>
