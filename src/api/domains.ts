import { http } from './http'

export const domainApi = {
  /** 등록된 도메인 이름 목록 */
  list: () => http.get<string[]>('/domains').then((res) => res.data),
}
