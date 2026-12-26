import { http } from './http'

export interface PermissionRequest {
  /** 권한을 받을 데이터 목록. 권한은 종류를 나누지 않고, 기간과 사유는 모두 같음 (탐색 트리 항목의 id, 예: portal-mssql.commerce.sales.orders) */
  targets: string[]
  /** 사용 기간 (YYYY-MM-DD) */
  startDate: string
  endDate: string
  reason: string
}

export type PermissionStatus = 'pending' | 'active' | 'reject'

/** 신청한 내역 */
export interface PermissionRequestDetail extends Omit<PermissionRequest, 'targets'> {
  id: string
  /** 권한 대상 데이터. id는 탐색 트리 항목의 id, path는 최상위 항목부터 그 데이터까지의 이름 */
  targets: { id: string; path: string[]; type: string }[]
  status: PermissionStatus
  requestedAt: string
  /** 반려한 관리자가 적은 사유 */
  rejectReason?: string
}

export const permissionRequestApi = {
  create: (body: PermissionRequest) => http.post('/permission-requests', body),

  /** 내가 신청한 내역 */
  list: () => http.get<PermissionRequestDetail[]>('/permission-requests').then((res) => res.data),

  /** 신청 1건의 내역 (재신청할 때 사용). 없는 신청 번호면 404 */
  get: (id: string) =>
    http
      .get<PermissionRequestDetail>(`/permission-requests/${encodeURIComponent(id)}`)
      .then((res) => res.data),
}
