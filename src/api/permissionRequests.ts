import { http } from './http'

export interface PermissionRequest {
  /** 권한을 받을 데이터 목록. 권한은 종류를 나누지 않고, 기간과 사유는 모두 같음 (탐색 트리 항목의 id, 예: zone1.platform1.commerce.sales.orders) */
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
}

// 샘플 데이터
const sampleRequests: PermissionRequestDetail[] = [
  {
    id: 'P-1004',
    targets: [
      { id: 'zone1.platform2', path: ['zone1', 'platform2'], type: 'Platform' },
      {
        id: 'zone2.platform1.marketing.campaign.surveys',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'surveys'],
        type: 'Table',
      },
      {
        id: 'zone2.platform1.marketing.campaign.push_messages',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'push_messages'],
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
        id: 'zone1.platform1.commerce.sales.orders',
        path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'],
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
    targets: [{ id: 'zone2.platform1.crm', path: ['zone2', 'platform1', 'crm'], type: 'Database' }],
    startDate: '2026-12-15',
    endDate: '2027-06-30',
    reason: '고객 정보 정리',
    status: 'reject',
    requestedAt: '2026-12-15',
  },
  {
    id: 'P-1001',
    targets: [{ id: 'zone2.platform1.crm', path: ['zone2', 'platform1', 'crm'], type: 'Database' }],
    startDate: '2026-12-10',
    endDate: '2027-01-10',
    reason: '고객 분석',
    status: 'active',
    requestedAt: '2026-12-10',
  },
  {
    id: 'P-1000',
    targets: [{ id: 'zone1.platform2', path: ['zone1', 'platform2'], type: 'Platform' }],
    startDate: '2026-11-23',
    endDate: '2027-05-31',
    reason: '신규 플랫폼 검토',
    status: 'reject',
    requestedAt: '2026-11-20',
  },
  {
    id: 'P-0999',
    targets: [
      {
        id: 'zone1.platform1.commerce.sales',
        path: ['zone1', 'platform1', 'commerce', 'sales'],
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
    targets: [{ id: 'zone2', path: ['zone2'], type: 'Zone' }],
    startDate: '2026-11-01',
    endDate: '2027-10-31',
    reason: '분석 환경 점검',
    status: 'reject',
    requestedAt: '2026-10-30',
  },
  {
    id: 'P-0997',
    targets: [
      {
        id: 'zone1.platform1.commerce',
        path: ['zone1', 'platform1', 'commerce'],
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
        id: 'zone2.platform1.marketing.campaign.campaigns',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'campaigns'],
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
        id: 'zone2.platform1.marketing.campaign.coupons',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'coupons'],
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
        id: 'zone2.platform1.marketing.campaign.events',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'events'],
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
        id: 'zone2.platform1.marketing.campaign.segments',
        path: ['zone2', 'platform1', 'marketing', 'campaign', 'segments'],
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

// TODO: 백엔드 API가 정해지면 주소와 요청 형식을 맞출 것
export const permissionRequestApi = {
  create: (body: PermissionRequest) => http.post('/permission-requests', body),

  /** 내가 신청한 내역 */
  // TODO: 조회 API가 준비되면 아래처럼 교체 (지금은 샘플 데이터)
  // http.get<PermissionRequestDetail[]>('/permission-requests').then((res) => res.data)
  list: () => Promise.resolve(sampleRequests),

  /** 신청 1건의 내역 (재신청할 때 사용) */
  // http.get<PermissionRequestDetail>(`/permission-requests/${id}`).then((res) => res.data)
  get: async (id: string): Promise<PermissionRequestDetail> => {
    const request = sampleRequests.find((item) => item.id === id)
    if (!request) throw new Error('없는 신청 번호입니다.')
    return request
  },
}
