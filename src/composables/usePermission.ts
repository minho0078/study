import { storeToRefs } from 'pinia'
import type { Role } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

/**
 * 버튼 단위 권한 체크용.
 * 화면에서 숨기는 것은 편의 기능일 뿐이고, 실제 차단은 반드시 서버에서 한다.
 */
export function usePermission() {
  const auth = useAuthStore()
  const { user } = storeToRefs(auth)

  /** can('ADMIN'), can('ADMIN', 'SUPER_ADMIN') → 현재 역할이 그중 하나면 true */
  const can = (...roles: Role[]) => auth.hasRole(...roles)

  return { user, can }
}
