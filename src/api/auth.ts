import { http } from './http'

export interface User {
  id: string
  name: string
  email: string
  department?: string
  /** 백엔드가 AD 그룹을 앱 역할로 바꿔서 내려줌 (예: ['ADMIN']) */
  roles: string[]
}

export const authApi = {
  /** 세션 쿠키로 현재 사용자 조회. 로그인 안 했으면 401 */
  me: () => http.get<User>('/auth/me').then((res) => res.data),

  logout: () => http.post('/auth/logout'),

  /** 백엔드 로그인 시작 주소. axios로 부르지 않고 페이지 이동에 사용 */
  loginUrl: (redirect: string) => `/api/auth/login?redirect=${encodeURIComponent(redirect)}`,
}
