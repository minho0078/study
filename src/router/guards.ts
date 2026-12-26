import type { RouteMeta, Router } from 'vue-router'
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

/** 현재 사용자의 역할로 볼 수 있는 화면인지 (GNB 등에서 메뉴를 숨길 때도 사용) */
export function canAccess({ roles }: RouteMeta) {
  return !roles || useAuthStore().hasRole(...roles)
}

/**
 * meta.roles가 있는 화면은 그 역할만 열 수 있게 함
 * 화면을 가리는 것뿐이므로 실제 차단은 반드시 서버에서 한다.
 */
export function setupRoleGuard(router: Router) {
  router.beforeEach(async (to) => {
    if (!to.meta.roles) return true

    const auth = useAuthStore()
    if (!auth.loaded) await auth.fetchMe()
    // 서버 오류로 역할을 모르면 막지 않음 (GNB에서 다시 시도할 수 있고, 역할을 알게 되면 GnbLayout이 확인)
    if (auth.loadError) return true
    if (!auth.isLoggedIn) return { name: 'login', query: { redirect: to.fullPath } }
    return canAccess(to.meta) || { name: 'forbidden', query: { from: to.fullPath } }
  })
}

/** 모든 화면에 로그인을 요구 */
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

    return true
  })
}
