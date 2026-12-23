import { http } from './http'

export interface PermissionRequest {
  /** 권한을 받을 데이터 목록. 권한은 종류를 나누지 않고, 기간과 사유는 모두 같음 (탐색 트리 항목의 id, 예: zone1.platform1.commerce.sales.orders) */
  targets: string[]
  /** 사용 기간 (YYYY-MM-DD) */
  startDate: string
  endDate: string
  reason: string
}

// TODO: 백엔드 API가 정해지면 주소와 요청 형식을 맞출 것
export const permissionRequestApi = {
  create: (body: PermissionRequest) => http.post('/permission-requests', body),
}
