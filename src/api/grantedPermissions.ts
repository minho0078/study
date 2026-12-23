export interface GrantedPermission {
  id: string
  /** 권한을 받은 데이터 (탐색 트리 항목의 id) */
  target: string
  /** 최상위 항목부터 권한을 받은 데이터까지의 이름 */
  path: string[]
  /** 데이터 종류 (예: Zone, Table) */
  dataType: string
  /** 사용 기간 (YYYY-MM-DD, 종료일 포함) */
  startDate: string
  endDate: string
}

// 샘플 데이터
const samplePermissions: GrantedPermission[] = [
  {
    id: 'G-12',
    target: 'zone1.platform1.commerce.sales.orders',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'orders'],
    dataType: 'Table',
    startDate: '2026-12-18',
    endDate: '2027-03-31',
  },
  {
    id: 'G-11',
    target: 'zone2.platform1.crm',
    path: ['zone2', 'platform1', 'crm'],
    dataType: 'Database',
    startDate: '2026-12-10',
    endDate: '2027-01-10',
  },
  {
    id: 'G-10',
    target: 'zone1.platform1.commerce.sales.daily_sales',
    path: ['zone1', 'platform1', 'commerce', 'sales', 'daily_sales'],
    dataType: 'Table',
    startDate: '2026-09-01',
    endDate: '2026-11-30',
  },
  {
    id: 'G-9',
    target: 'zone2.platform1.marketing.campaign.campaigns',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'campaigns'],
    dataType: 'Table',
    startDate: '2026-08-20',
    endDate: '2027-02-19',
  },
  {
    id: 'G-8',
    target: 'zone2.platform1.marketing.campaign.coupons',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'coupons'],
    dataType: 'Table',
    startDate: '2026-08-03',
    endDate: '2027-08-02',
  },
  {
    id: 'G-7',
    target: 'zone2.platform1.marketing.campaign.events',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'events'],
    dataType: 'Table',
    startDate: '2026-07-21',
    endDate: '2027-01-20',
  },
  {
    id: 'G-6',
    target: 'zone2.platform1.marketing.campaign.segments',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'segments'],
    dataType: 'Table',
    startDate: '2026-07-06',
    endDate: '2026-12-31',
  },
  {
    id: 'G-5',
    target: 'zone2.platform1.marketing.campaign.banners',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'banners'],
    dataType: 'Table',
    startDate: '2026-06-15',
    endDate: '2027-06-14',
  },
  {
    id: 'G-4',
    target: 'zone2.platform1.marketing.campaign.clicks',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'clicks'],
    dataType: 'Table',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
  },
  {
    id: 'G-3',
    target: 'zone2.platform1.marketing.campaign.impressions',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'impressions'],
    dataType: 'Table',
    startDate: '2026-05-18',
    endDate: '2027-05-17',
  },
  {
    id: 'G-2',
    target: 'zone2.platform1.marketing.campaign.signups',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'signups'],
    dataType: 'Table',
    startDate: '2026-05-04',
    endDate: '2027-05-03',
  },
  {
    id: 'G-1',
    target: 'zone2.platform1.marketing.campaign.referrals',
    path: ['zone2', 'platform1', 'marketing', 'campaign', 'referrals'],
    dataType: 'Table',
    startDate: '2026-04-13',
    endDate: '2026-10-12',
  },
]

export const grantedPermissionApi = {
  /** 내가 받은 권한 (만료된 권한도 포함) */
  // TODO: 조회 API가 준비되면 아래처럼 교체 (지금은 샘플 데이터)
  // http.get<GrantedPermission[]>('/granted-permissions').then((res) => res.data)
  list: () => Promise.resolve(samplePermissions),
}
