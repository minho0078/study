import { http } from './http'
import type { PermissionRequestDetail } from './permissionRequests'

/** 관리자가 보는 신청. 모든 사용자의 신청이 대상 */
export interface AdminPermissionRequest extends PermissionRequestDetail {
  requester: { name: string; email: string; department?: string }
  /** 승인·반려한 날짜(YYYY-MM-DD)와 관리자 이름. 검토 중이면 없음 */
  processedAt?: string
  processedBy?: string
}

const url = (id: string, action: string) =>
  `/admin/permission-requests/${encodeURIComponent(id)}/${action}`

export const adminPermissionRequestApi = {
  /** 모든 신청 (검토 중, 승인, 반려) */
  list: () =>
    http.get<AdminPermissionRequest[]>('/admin/permission-requests').then((res) => res.data),

  approve: (id: string) => http.post(url(id, 'approve')),

  /** 사유는 신청한 사용자에게도 보임 */
  reject: (id: string, reason: string) => http.post(url(id, 'reject'), { reason }),
}
