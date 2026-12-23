import { http } from './http'

export interface Member {
  id: number
  name: string
  email: string
}

export const memberApi = {
  list: () => http.get<Member[]>('/members').then((res) => res.data),

  remove: (id: number) => http.delete(`/members/${id}`),
}
