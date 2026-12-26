import type { Role } from './auth'
import { http } from './http'

/** SUPER_ADMIN이 바꿀 수 있는 역할 */
export type AssignableRole = Exclude<Role, 'SUPER_ADMIN'>

export interface Account {
  id: string
  name: string
  email: string
  department?: string
  role: AssignableRole
}

export const accountApi = {
  /** USER와 ADMIN 계정 (SUPER_ADMIN 계정은 제외) */
  list: () => http.get<Account[]>('/admin/accounts').then((res) => res.data),

  /** ADMIN으로 임명하거나 USER로 되돌림 */
  setRole: (id: string, role: AssignableRole) =>
    http.put(`/admin/accounts/${encodeURIComponent(id)}/role`, { role }),
}
