import type { AdminPermissionRequest } from '../../src/api/adminPermissionRequests.ts'
import { permissionRequests } from './permissionRequests.ts'
import { users } from './user.ts'

export const requesters = {
  LEE: { name: '이서연', email: 'seoyeon@example.com', department: '매출분석팀' },
  PARK: { name: '박준호', email: 'junho@example.com', department: '마케팅팀' },
  JUNG: { name: '정하늘', email: 'haneul@example.com', department: '고객지원팀' },
}

/** 다른 사용자들의 신청 */
const others: AdminPermissionRequest[] = [
  {
    id: 'R-2007',
    requester: requesters.PARK,
    targets: [
      {
        id: 'portal-trino.marketing.campaign.coupons',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'coupons'],
        type: 'Table',
      },
    ],
    startDate: '2026-12-28',
    endDate: '2027-03-31',
    reason: '쿠폰 발급 대비 사용률 보고서 작성',
    status: 'pending',
    requestedAt: '2026-12-24',
  },
  {
    id: 'R-2006',
    requester: requesters.LEE,
    targets: [
      {
        id: 'portal-mssql.commerce.sales.orders',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce', 'sales', 'orders'],
        type: 'Table',
      },
      {
        id: 'portal-mssql.commerce.sales.daily_sales',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce', 'sales', 'daily_sales'],
        type: 'Table',
      },
    ],
    startDate: '2026-12-28',
    endDate: '2027-06-30',
    reason: '월별 매출 지표 자동화',
    status: 'pending',
    requestedAt: '2026-12-23',
  },
  {
    id: 'R-2005',
    requester: requesters.JUNG,
    targets: [
      {
        id: 'portal-trino.crm',
        path: ['데이터베이스', 'trino', 'portal-trino', 'crm'],
        type: 'Database',
      },
    ],
    startDate: '2026-12-24',
    endDate: '2027-12-24',
    reason: '고객 문의 유형 분석',
    status: 'pending',
    requestedAt: '2026-12-21',
  },
  {
    id: 'R-2004',
    requester: requesters.JUNG,
    targets: [
      {
        id: 'portal-mssql.commerce.sales',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce', 'sales'],
        type: 'Schema',
      },
    ],
    startDate: '2026-12-21',
    endDate: '2027-02-28',
    reason: '정산 금액 대조',
    status: 'active',
    requestedAt: '2026-12-17',
    processedAt: '2026-12-19',
    processedBy: users.ADMIN.name,
  },
  {
    id: 'R-2003',
    requester: requesters.PARK,
    targets: [{ id: 'database.mssql', path: ['데이터베이스', 'mssql'], type: 'ServiceType' }],
    startDate: '2026-12-14',
    endDate: '2027-12-13',
    reason: '데이터 확인',
    status: 'reject',
    requestedAt: '2026-12-11',
    processedAt: '2026-12-14',
    processedBy: users.ADMIN.name,
    rejectReason: '필요한 테이블만 골라서 다시 신청해 주세요.',
  },
]

// USER 계정의 신청은 복사하지 않고 같은 객체에 정보를 더함 → 승인·반려하면 그 계정의 권한 신청 현황에도 반영됨
const mine = permissionRequests.map((request) =>
  Object.assign(
    request,
    { requester: { name: users.USER.name, email: users.USER.email } },
    request.status !== 'pending' && {
      processedAt: request.requestedAt,
      processedBy: users.ADMIN.name,
    },
  ),
)

/** 모든 사용자의 신청 (최근 신청부터) */
export const adminPermissionRequests: AdminPermissionRequest[] = [...others, ...mine].sort((a, b) =>
  b.requestedAt.localeCompare(a.requestedAt),
)
