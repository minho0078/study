import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import router from './router'
import { setAuthErrorHandler } from './api/http'
import { useAuthStore } from './stores/auth'
import './assets/main.css'

const app = createApp(App)
const pinia = createPinia()

// 순서 중요: 라우터 가드가 스토어를 쓰므로 Pinia를 먼저 등록
app.use(pinia)
app.use(router)
app.use(VueQueryPlugin, {
  queryClientConfig: {
    // 기본값(3회 재시도)이면 401/403도 반복 호출되고 오류 표시가 늦어지므로 끈다.
    // 재시도가 필요한 조회는 useQuery에서 개별로 retry를 지정
    defaultOptions: { queries: { retry: false } },
  },
})

// http.ts는 라우터를 직접 import하지 않고, 여기서 "401/403이면 어디로 갈지"를 등록
setAuthErrorHandler((status) => {
  const current = router.currentRoute.value

  if (status === 401) {
    useAuthStore(pinia).clear()
    if (current.name !== 'login') {
      router.replace({ name: 'login', query: { redirect: current.fullPath, expired: '1' } })
    }
    return
  }

  router.replace({ name: 'forbidden', query: { from: current.fullPath } })
})

// 첫 화면의 가드(세션 확인)가 끝난 뒤에 마운트해서 화면 깜빡임 방지
router.isReady().then(() => app.mount('#app'))
