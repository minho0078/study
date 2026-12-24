import { useColorMode } from '@vueuse/core'
import { computed } from 'vue'

/**
 * 다크 모드 여부. 바꾸면 html에 dark 클래스를 붙이고 브라우저에 저장함 (고르기 전에는 라이트 모드)
 * 저장 이름은 첫 화면이 밝게 깜빡이지 않도록 먼저 적용하는 index.html의 스크립트와 같아야 함
 */
export function useDarkMode() {
  const mode = useColorMode({ storageKey: 'color-mode', initialValue: 'light' })
  return computed({
    get: () => mode.value === 'dark',
    set: (dark) => (mode.value = dark ? 'dark' : 'light'),
  })
}
