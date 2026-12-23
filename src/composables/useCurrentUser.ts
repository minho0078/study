import { computed } from 'vue'
import type { User } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

// TODO: 로그인 가드(setupGuards)를 켜면 auth.user가 항상 있으므로 샘플 사용자는 제거
const sampleUser: User = { id: 'sample', name: 'shadcn', email: 'm@example.com', roles: [] }

/** 화면에 표시할 현재 사용자. 로그인 정보가 없으면 샘플 사용자 (표시용, 권한 검사에는 쓰지 않음) */
export function useCurrentUser() {
  const auth = useAuthStore()
  return computed<User>(() => auth.user ?? sampleUser)
}
