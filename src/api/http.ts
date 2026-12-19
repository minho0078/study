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
