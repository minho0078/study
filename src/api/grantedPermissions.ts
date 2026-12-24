import { http } from './http'

export interface GrantedPermission {
  id: string
  /** 권한을 받은 데이터 (탐색 트리 항목의 id) */
  target: string
  /** 최상위 항목부터 권한을 받은 데이터까지의 이름 */
  path: string[]
  /** 데이터 종류 (예: Service, Table) */
  dataType: string
  /** 사용 기간 (YYYY-MM-DD, 종료일 포함) */
  startDate: string
  endDate: string
}

export const grantedPermissionApi = {
  /** 내가 받은 권한 (만료된 권한도 포함) */
  list: () => http.get<GrantedPermission[]>('/granted-permissions').then((res) => res.data),
}
