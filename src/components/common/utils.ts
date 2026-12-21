import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'

/** 메뉴 활성 표시용: 주어진 라우트가 현재 라우트와 같은지 확인 */
export function useRouteActive() {
  const route = useRoute()
  const router = useRouter()

  function isActive(to?: RouteLocationRaw) {
    return !!to && router.resolve(to).path === route.path
  }

  return { route, isActive }
}
