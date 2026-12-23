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
      {
        id: 'zone1.platform1.commerce.sales.orders',
        path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'],
        type: 'Table',
      },
      {
        id: 'zone1.platform1.commerce.sales.daily_sales',
        path: ['zone1', 'platform1', 'commerce', 'sales', 'daily_sales'],
        type: 'Table',
      },
      { id: 'zone2', path: ['zone2'], type: 'Zone' },
    ],
    startDate: '2026-12-23',
    endDate: '2027-01-31',
    reason: '연말 매출 분석',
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
