import { http } from './http'

export type PermissionType = 'read' | 'write'

export interface PermissionRequest {
  /** 권한을 받을 데이터 목록. 모두 같은 권한·기간·사유로 신청 (탐색 트리 항목의 id, 예: zone1.platform1.commerce.sales.orders) */
  targets: string[]
  /** 신청할 권한 종류 (하나 이상) */
  types: PermissionType[]
  /** 사용 기간 (YYYY-MM-DD) */
  startDate: string
  endDate: string
  reason: string
}

// TODO: 백엔드 API가 정해지면 주소와 요청 형식을 맞출 것
export const permissionRequestApi = {
  create: (body: PermissionRequest) => http.post('/permission-requests', body),
}
