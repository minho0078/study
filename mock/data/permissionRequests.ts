import type { PermissionRequestDetail } from '../../src/api/permissionRequests.ts'

export const permissionRequests: PermissionRequestDetail[] = [
  {
    id: 'P-1004',
    targets: [
      {
        id: 'portal-mssql.inventory',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'inventory'],
        type: 'Database',
      },
      {
        id: 'portal-trino.marketing.campaign.surveys',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'surveys'],
        type: 'Table',
      },
      {
        id: 'portal-trino.marketing.campaign.push_messages',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'push_messages'],
        type: 'Table',
      },
    ],
    startDate: '2026-12-23',
    endDate: '2027-01-31',
    reason: '연말 고객 반응 분석',
    status: 'pending',
    requestedAt: '2026-12-22',
  },
  {
    id: 'P-1003',
    targets: [
      {
        id: 'portal-mssql.commerce.sales.orders',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce', 'sales', 'orders'],
        type: 'Table',
      },
    ],
    startDate: '2026-12-18',
    endDate: '2027-03-31',
    reason: '주문 현황 대시보드 제작',
    status: 'active',
    requestedAt: '2026-12-18',
  },
  {
    id: 'P-1002',
    targets: [
      {
        id: 'portal-trino.crm',
        path: ['데이터베이스', 'trino', 'portal-trino', 'crm'],
        type: 'Database',
      },
    ],
    startDate: '2026-12-15',
    endDate: '2027-06-30',
    reason: '고객 정보 정리',
    status: 'reject',
    rejectReason: '사용 목적을 더 자세히 적어 주세요.',
    requestedAt: '2026-12-15',
  },
  {
    id: 'P-1001',
    targets: [
      {
        id: 'portal-trino.crm',
        path: ['데이터베이스', 'trino', 'portal-trino', 'crm'],
        type: 'Database',
      },
    ],
    startDate: '2026-12-10',
    endDate: '2027-01-10',
    reason: '고객 분석',
    status: 'active',
    requestedAt: '2026-12-10',
  },
  {
    id: 'P-1000',
    targets: [
      {
        id: 'portal-mssql.inventory',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'inventory'],
        type: 'Database',
      },
    ],
    startDate: '2026-11-23',
    endDate: '2027-05-31',
    reason: '재고 데이터 검토',
    status: 'reject',
    rejectReason: '재고 데이터는 담당 부서의 확인이 먼저 필요합니다.',
    requestedAt: '2026-11-20',
  },
  {
    id: 'P-0999',
    targets: [
      {
        id: 'portal-mssql.commerce.sales',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce', 'sales'],
        type: 'Schema',
      },
    ],
    startDate: '2026-11-13',
    endDate: '2026-12-12',
    reason: '매출 지표 정리',
    status: 'active',
    requestedAt: '2026-11-12',
  },
  {
    id: 'P-0998',
    targets: [{ id: 'database.trino', path: ['데이터베이스', 'trino'], type: 'ServiceType' }],
    startDate: '2026-11-01',
    endDate: '2027-10-31',
    reason: '분석 환경 점검',
    status: 'reject',
    rejectReason: '필요한 데이터만 골라서 다시 신청해 주세요.',
    requestedAt: '2026-10-30',
  },
  {
    id: 'P-0997',
    targets: [
      {
        id: 'portal-mssql.commerce',
        path: ['데이터베이스', 'mssql', 'portal-mssql', 'commerce'],
        type: 'Database',
      },
    ],
    startDate: '2026-10-08',
    endDate: '2026-11-30',
    reason: '상품 판매 분석',
    status: 'active',
    requestedAt: '2026-10-08',
  },
  {
    id: 'P-0996',
    targets: [
      {
        id: 'portal-trino.marketing.campaign.campaigns',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'campaigns'],
        type: 'Table',
      },
    ],
    startDate: '2026-08-20',
    endDate: '2027-02-19',
    reason: '캠페인 성과 분석',
    status: 'active',
    requestedAt: '2026-08-19',
  },
  {
    id: 'P-0995',
    targets: [
      {
        id: 'portal-trino.marketing.campaign.coupons',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'coupons'],
        type: 'Table',
      },
    ],
    startDate: '2026-08-03',
    endDate: '2027-08-02',
    reason: '쿠폰 사용률 분석',
    status: 'active',
    requestedAt: '2026-07-31',
  },
  {
    id: 'P-0994',
    targets: [
      {
        id: 'portal-trino.marketing.campaign.events',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'events'],
        type: 'Table',
      },
    ],
    startDate: '2026-07-21',
    endDate: '2027-01-20',
    reason: '이벤트 효과 분석',
    status: 'active',
    requestedAt: '2026-07-20',
  },
  {
    id: 'P-0993',
    targets: [
      {
        id: 'portal-trino.marketing.campaign.segments',
        path: ['데이터베이스', 'trino', 'portal-trino', 'marketing', 'campaign', 'segments'],
        type: 'Table',
      },
    ],
    startDate: '2026-07-06',
    endDate: '2026-12-31',
    reason: '고객 분류 기준 확인',
    status: 'active',
    requestedAt: '2026-07-03',
  },
]
