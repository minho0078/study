/** 탐색 트리의 항목. 하위 항목은 포함하지 않고 개수만 내려옴 (펼칠 때 searchApi.children 으로 조회) */
export interface SearchNode {
  /** 트리 전체에서 유일한 값 (주소의 ?node= 로 사용) */
  id: string
  name: string
  /** 항목 종류 (예: Zone, Table, Column) */
  type: string
  description?: string
  /** 바로 아래 하위 항목 수 (0이면 펼칠 수 없음) */
  childCount: number
}

type SampleNode = Omit<SearchNode, 'childCount'> & { children?: SampleNode[] }

// 샘플 데이터: Zone > Platform > Database > Schema > Table > Column (6뎁스)
const sampleTree: SampleNode[] = [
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
        children: [{ id: 'zone2.platform1.crm', name: 'crm', type: 'Database' }],
      },
    ],
  },
]

const toNode = ({ children, ...node }: SampleNode): SearchNode => ({
  ...node,
  childCount: children?.length ?? 0,
})

/** 최상위 항목부터 id 항목까지의 경로 (없으면 빈 배열) */
function findSamplePath(nodes: SampleNode[], id: string): SampleNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const path = findSamplePath(node.children ?? [], id)
    if (path.length) return [node, ...path]
  }
  return []
}

// TODO: API가 준비되면 아래 두 함수를 http.get 호출로 교체. 지금은 검색어와 관계없이 샘플을 돌려줌
export const searchApi = {
  /**
   * parentId 바로 아래 항목만 조회. parentId가 없으면 최상위 항목
   * 검색어가 빈 문자열이면 전체, 있으면 검색 결과에 포함되는 항목만
   */
  // http.get<SearchNode[]>('/search/nodes', { params: { q: _keyword, parentId } }).then((res) => res.data)
  children: async (_keyword: string, parentId?: string): Promise<SearchNode[]> => {
    const nodes = parentId ? findSamplePath(sampleTree, parentId).at(-1)?.children : sampleTree
    return (nodes ?? []).map(toNode)
  },

  /**
   * 최상위 항목부터 id 항목까지의 경로 (없으면 빈 배열)
   * 주소로 바로 열거나 새로고침해서 상위 항목을 아직 모를 때 사용
   */
  // http.get<SearchNode[]>('/search/path', { params: { q: _keyword, id } }).then((res) => res.data)
  path: async (_keyword: string, id: string): Promise<SearchNode[]> =>
    findSamplePath(sampleTree, id).map(toNode),
}
