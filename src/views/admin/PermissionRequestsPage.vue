<script setup lang="ts">
import { computed, ref } from 'vue'
import { ListSearchInput } from '@/components/common'
import { AdminRequestTable, RequestReviewForm } from '@/components/permission'
import { useAdminPermissionRequests } from '@/composables/useAdminPermissionRequests'
import { searchRequests } from '@/lib/requestSearch'

const { pending, error, isPending, refetch } = useAdminPermissionRequests()

const keyword = ref('')
const rows = computed(() => searchRequests(pending.value, keyword.value))
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">권한 요청 목록</h1>
      <p class="text-muted-foreground text-sm">
        검토를 기다리는 신청을 펼쳐 내용을 확인하고 승인하거나 반려합니다.
      </p>
    </div>

    <div class="bg-background overflow-hidden rounded-xl border">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <p class="text-muted-foreground px-2 text-sm" aria-live="polite">{{ rows.length }}건</p>
        <ListSearchInput
          v-model="keyword"
          label="신청 검색"
          placeholder="신청자, 데이터, 사유로 검색"
          class="w-full sm:w-72"
        />
      </div>
      <AdminRequestTable
        :requests="rows"
        :conditions="keyword"
        :is-pending="isPending"
        :error="error"
        :empty-text="pending.length ? '검색 결과가 없습니다.' : '검토할 신청이 없습니다.'"
        @retry="refetch()"
      >
        <template #actions="{ request }">
          <RequestReviewForm :request-id="request.id" />
        </template>
      </AdminRequestTable>
    </div>
  </section>
</template>
