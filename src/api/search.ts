/** 검색 결과 트리의 항목. children을 중첩해 6뎁스까지 내려옴 (화면은 깊이를 제한하지 않음) */
export interface SearchNode {
  /** 트리 전체에서 유일한 값 (주소의 ?node= 로 사용) */
  id: string
  name: string
  /** 항목 종류 (예: Zone, Table, Column) */
  type: string
  description?: string
  children?: SearchNode[]
}

export interface SearchResult {
  tree: SearchNode[]
}

// 샘플 데이터: Zone > Platform > Database > Schema > Table > Column (6뎁스)
const sampleTree: SearchNode[] = [
  {
    id: 'zone1',
    name: 'zone1',
    type: 'Zone',
    description: '서비스 운영 데이터 영역',
    children: [
      {
        id: 'zone1.platform1',
        name: 'platform1',
        type: 'Platform',
        children: [
          {
            id: 'zone1.platform1.commerce',
            name: 'commerce',
            type: 'Database',
            children: [
              {
                id: 'zone1.platform1.commerce.sales',
                name: 'sales',
                type: 'Schema',
                children: [
                  {
                    id: 'zone1.platform1.commerce.sales.orders',
                    name: 'orders',
                    type: 'Table',
                    description: '주문 내역',
                    children: [
                      {
                        id: 'zone1.platform1.commerce.sales.orders.order_id',
                        name: 'order_id',
                        type: 'Column',
                        description: '주문 번호',
                      },
                      {
                        id: 'zone1.platform1.commerce.sales.orders.status',
                        name: 'status',
                        type: 'Column',
                        description: '주문 상태',
                      },
                    ],
                  },
                  {
                    id: 'zone1.platform1.commerce.sales.daily_sales',
                    name: 'daily_sales',
                    type: 'Table',
                    description: '일별 매출 집계',
                    children: [
                      {
                        id: 'zone1.platform1.commerce.sales.daily_sales.sale_date',
                        name: 'sale_date',
                        type: 'Column',
                        description: '매출 일자',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { id: 'zone1.platform2', name: 'platform2', type: 'Platform' },
    ],
  },
  {
    id: 'zone2',
    name: 'zone2',
    type: 'Zone',
    description: '분석용 데이터 영역',
    children: [
      {
        id: 'zone2.platform1',
        name: 'platform1',
        type: 'Platform',
        children: [
          { id: 'zone2.platform1.crm', name: 'crm', type: 'Database' },
          {
            id: 'zone2.platform1.marketing',
            name: 'marketing',
            type: 'Database',
            children: [
              {
                id: 'zone2.platform1.marketing.campaign',
                name: 'campaign',
                type: 'Schema',
                children: [
                  {
                    id: 'zone2.platform1.marketing.campaign.campaigns',
                    name: 'campaigns',
                    type: 'Table',
                    description: '캠페인 목록',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.coupons',
                    name: 'coupons',
                    type: 'Table',
                    description: '쿠폰 발급 내역',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.events',
                    name: 'events',
                    type: 'Table',
                    description: '이벤트 참여 내역',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.segments',
                    name: 'segments',
                    type: 'Table',
                    description: '고객 분류',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.banners',
                    name: 'banners',
                    type: 'Table',
                    description: '배너 노출 설정',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.clicks',
                    name: 'clicks',
                    type: 'Table',
                    description: '광고 클릭 기록',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.impressions',
                    name: 'impressions',
                    type: 'Table',
                    description: '광고 노출 기록',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.signups',
                    name: 'signups',
                    type: 'Table',
                    description: '가입 경로',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.referrals',
                    name: 'referrals',
                    type: 'Table',
                    description: '추천 가입 내역',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.surveys',
                    name: 'surveys',
                    type: 'Table',
                    description: '설문 응답',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.push_messages',
                    name: 'push_messages',
                    type: 'Table',
                    description: '푸시 발송 기록',
                  },
                  {
                    id: 'zone2.platform1.marketing.campaign.email_logs',
                    name: 'email_logs',
                    type: 'Table',
                    description: '이메일 발송 기록',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const searchApi = {
  /** 검색어에 맞는 트리를 조회. 검색어가 빈 문자열이면 전체 트리 */
  // TODO: 검색 API가 준비되면 아래처럼 교체. 지금은 검색어와 관계없이 샘플을 돌려줌
  // http.get<SearchResult>('/search', { params: { q: _keyword }, signal }).then((res) => res.data)
  search: (_keyword: string): Promise<SearchResult> => Promise.resolve({ tree: sampleTree }),
}

/** 최상위 항목부터 id 항목까지의 경로 (없으면 빈 배열) */
export function findNodePath(nodes: SearchNode[], id: string): SearchNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const path = findNodePath(node.children ?? [], id)
    if (path.length) return [node, ...path]
  }
  return []
}

/** 상위 항목이 함께 있는 id를 뺌 (상위 항목을 고르면 하위 항목도 포함되므로) */
export function removeNestedIds(nodes: SearchNode[], ids: string[]): string[] {
  const all = new Set(ids)
  return ids.filter(
    (id) =>
      !findNodePath(nodes, id)
        .slice(0, -1)
        .some((parent) => all.has(parent.id)),
  )
}
