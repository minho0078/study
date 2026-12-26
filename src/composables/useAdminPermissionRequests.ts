import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { adminPermissionRequestApi } from '@/api/adminPermissionRequests'

/** 모든 사용자의 신청을 검토를 기다리는 것과 처리한 것으로 나눔 */
export function useAdminPermissionRequests() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin-permission-requests'],
    queryFn: adminPermissionRequestApi.list,
  })
  const pending = computed(() => (data.value ?? []).filter(({ status }) => status === 'pending'))
  /** 최근에 처리한 신청부터 */
  const processed = computed(() =>
    (data.value ?? [])
      .filter(({ status }) => status !== 'pending')
      .sort((a, b) => (b.processedAt ?? '').localeCompare(a.processedAt ?? '')),
  )
  return { pending, processed, error, isPending, refetch }
}
