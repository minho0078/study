import type { AdminPermissionRequest } from '@/api/adminPermissionRequests'
import { searchList } from './listSearch'

/** 신청자(이름·부서·이메일), 대상 데이터의 경로, 신청 사유, 신청 번호, 처리자, 반려 사유에서 찾음 */
export const searchRequests = (requests: AdminPermissionRequest[], keyword: string) =>
  searchList(requests, keyword, ({ id, requester, targets, reason, processedBy, rejectReason }) => [
    id,
    requester.name,
    requester.department,
    requester.email,
    ...targets.map(({ path }) => path.join('/')),
    reason,
    processedBy,
    rejectReason,
  ])
