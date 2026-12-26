<script setup lang="ts">
import { computed, ref } from 'vue'
import { ListSearchInput } from '@/components/common'
import { AdminRequestTable, StatusFilter } from '@/components/permission'
import { useAdminPermissionRequests } from '@/composables/useAdminPermissionRequests'
import { requestStatus } from '@/lib/permissionStatus'
import { searchRequests } from '@/lib/requestSearch'

const { processed, error, isPending, refetch } = useAdminPermissionRequests()

const keyword = ref('')
/** 검색어에 맞는 신청. 상태별 개수도 이 안에서 셈 */
const found = computed(() => searchRequests(processed.value, keyword.value))

const filter = ref<'all' | 'active' | 'reject'>('all')
const filters = computed(() => [
  { value: 'all' as const, label: '전체', count: found.value.length },
  ...(['active', 'reject'] as const).map((status) => ({
    value: status,
    label: requestStatus[status].label,
    count: found.value.filter((request) => request.status === status).length,
  })),
])
const emptyText = computed(() => {
  if (!processed.value.length) return '처리한 신청이 없습니다.'
  return keyword.value.trim() ? '검색 결과가 없습니다.' : '해당하는 신청이 없습니다.'
})
const rows = computed(() =>
  found.value.filter(({ status }) => filter.value === 'all' || status === filter.value),
)
</script>

<template>
  <section class="mx-auto w-full max-w-5xl space-y-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-semibold">권한 승인 내역</h1>
      <p class="text-muted-foreground text-sm">승인하거나 반려한 신청을 확인합니다.</p>
    </div>

    <div class="bg-background overflow-hidden rounded-xl border">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <StatusFilter v-model="filter" :items="filters" />
        <ListSearchInput
          v-model="keyword"
          label="신청 검색"
          placeholder="신청자, 데이터, 사유로 검색"
          class="w-full sm:w-72"
        />
      </div>
      <AdminRequestTable
        processed
        :requests="rows"
        :conditions="`${filter} ${keyword}`"
        :is-pending="isPending"
        :error="error"
        :empty-text="emptyText"
        @retry="refetch()"
      />
    </div>
  </section>
</template>
