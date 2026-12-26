import { useEventListener } from '@vueuse/core'
import { nextTick, onBeforeUnmount, type Ref } from 'vue'
import { useRouter } from 'vue-router'

/**
 * 창이 아니라 el 안에서 스크롤하는 화면에서 브라우저의 기본 동작을 대신함
 * - 다른 화면으로 이동하면 맨 위부터 보여 주고, 뒤로·앞으로 가면 보던 위치로 되돌림
 * - 아무것도 선택하지 않은 상태에서 PageDown 같은 키를 누르면 스크롤
 */
export function useScrollArea(el: Readonly<Ref<HTMLElement | null>>) {
  const router = useRouter()
  // vue-router가 history.state에 넣는 방문 순서
  const currentPosition = () => Number(window.history.state?.position ?? 0)
  const saved = new Map<number, number>()
  let position = currentPosition()
  let isPop = false

  // popstate를 직접 받으면 vue-router가 이동을 끝낸 뒤에야 알 수 있음
  const stopListen = router.options.history.listen(() => (isPop = true))

  const stopAfterEach = router.afterEach(async (to, from, failure) => {
    if (failure) {
      isPop = false
      return
    }
    // 아직 이전 화면이 그려져 있을 때의 위치
    if (el.value) saved.set(position, el.value.scrollTop)
    position = currentPosition()
    const top = isPop ? saved.get(position) : to.path === from.path ? undefined : 0
    isPop = false
    if (top === undefined) return
    await nextTick()
    if (el.value) el.value.scrollTop = top
  })
  onBeforeUnmount(() => {
    stopListen()
    stopAfterEach()
  })

  useEventListener(window, 'keydown', (event) => {
    if (!el.value || event.defaultPrevented || event.target !== document.body) return
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const { clientHeight, scrollHeight } = el.value
    const page = clientHeight * 0.875
    const distance = {
      ArrowDown: 40,
      ArrowUp: -40,
      PageDown: page,
      PageUp: -page,
      ' ': event.shiftKey ? -page : page,
      End: scrollHeight,
      Home: -scrollHeight,
    }[event.key]
    if (distance === undefined) return
    event.preventDefault()
    el.value.scrollBy({ top: distance })
  })
}
