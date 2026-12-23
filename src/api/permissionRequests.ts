import { http } from './http'

export type PermissionType = 'read' | 'write'

export interface PermissionRequest {
  /** 권한을 받을 데이터 (데이터베이스·테이블 이름) */
  target: string
  type: PermissionType
  /** 사용 기간 (YYYY-MM-DD) */
  startDate: string
  endDate: string
  reason: string
}

// TODO: 백엔드 API가 정해지면 주소와 요청 형식을 맞출 것
export const permissionRequestApi = {
  create: (body: PermissionRequest) => http.post('/permission-requests', body),
}
