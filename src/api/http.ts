import axios, { type AxiosError } from 'axios'
// import router from '@/router'

type AuthErrorHandler = (status: 401 | 403) => void
let onAuthError: AuthErrorHandler | null = null

/**
 * main.ts에서 라우터 이동 방법을 등록한다.
 * http.ts가 router를 직접 import하면 router → guards → store → http → router
 * 순환 참조가 생기므로 이렇게 바깥에서 넣어준다.
 */
export function setAuthErrorHandler(handler: AuthErrorHandler) {
  onAuthError = handler
}

export const http = axios.create({
  baseURL: '/api',
  withCredentials: true, // 세션 쿠키 전송
  timeout: 15_000,
})

http.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const status = error.response?.status

    // /auth/me의 401은 "아직 로그인 안 함"이라는 정상 응답 → 가드가 직접 처리
    const isMeRequest = error.config?.url === '/auth/me'

    if (status === 401 && !isMeRequest) {
      onAuthError?.(401)
    } else if (status === 403) {
      onAuthError?.(403)
    }

    return Promise.reject(error)
  },
)

/**
 * Axios를 거치지 않는 fetch 요청(hyparquet 등)용 래퍼.
 * Axios 인터셉터와 같은 핸들러(setAuthErrorHandler)로 401/403을 처리한다.
 * 쿠키는 같은 출처에서 fetch 기본값(credentials: 'same-origin')으로 전송된다.
 */
export const authFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init)

  if (res.status === 401) {
    onAuthError?.(401)
  } else if (res.status === 403 && init?.method !== 'HEAD') {
    // hyparquet는 HEAD가 403이면 Range GET으로 크기를 다시 조회한다(서명 URL 대응).
    // HEAD의 403은 최종 실패가 아니므로 이동시키지 않고, 이어지는 GET의 결과로 판단한다.
    onAuthError?.(403)
  }

  return res
}
