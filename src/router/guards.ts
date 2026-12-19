import type { Router } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

/**
 * redirect 값은 주소창에서 누구나 바꿀 수 있으므로
 * 우리 앱 안의 경로("/..." 형태)만 허용한다. (외부 사이트로 튕기기 방지)
 */
export function safeRedirect(value: unknown, fallback = '/') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  return value
}

export function setupGuards(router: Router) {
  router.beforeEach(async (to) => {
    const auth = useAuthStore()

    // 1) 새로고침 직후 한 번만 세션 확인
    if (!auth.loaded) await auth.fetchMe()

    // 2) 공개 페이지
    if (to.meta.public) {
      // 이미 로그인했는데 로그인 화면으로 오면 원래 가려던 곳으로
      if (to.name === 'login' && auth.isLoggedIn) {
        return safeRedirect(to.query.redirect)
      }
      return true
    }

    // 3) 로그인 필요
    if (!auth.isLoggedIn) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    // 4) 권한 필요
    const roles = to.meta.roles
    if (roles?.length && !auth.hasRole(...roles)) {
      return { name: 'forbidden', query: { from: to.fullPath } }
    }

    return true
  })
}
