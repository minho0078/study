import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

/** 화면에 표시할 현재 사용자. 조회 중이거나 로그인하지 않았으면 undefined (표시용, 권한 검사에는 쓰지 않음) */
export function useCurrentUser() {
  const auth = useAuthStore()
  // 로그인 가드(setupGuards)를 켜면 가드가 먼저 조회하므로 여기서는 조회하지 않음
  if (!auth.loaded) auth.fetchMe()
  return computed(() => auth.user ?? undefined)
}
