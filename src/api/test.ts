import { http } from './http'

export const testApi = {
  /** GET /api/test (baseURL이 '/api'라서 '/test'만 적는다) */
  // TODO: 백엔드 응답 형식이 정해지면 unknown을 실제 타입으로 교체
  get: () => http.get<unknown>('/test').then((res) => res.data),
}
