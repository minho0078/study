import { useEventListener } from '@vueuse/core'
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

/**
 * Ctrl(⌘)+K: 검색창으로 초점 이동
 * 화면에 보이는 검색창만 반응하므로, GNB와 본문 검색창이 같이 등록해도 됨
 */
export function useSearchShortcut(getInput: () => HTMLInputElement | null | undefined) {
  useEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
    const input = getInput()
    if (!input?.offsetParent) return
    event.preventDefault()
    input.focus()
    input.select()
  })
}
