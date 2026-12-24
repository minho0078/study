import { http } from './http'

/** 검색 결과 트리의 항목. children을 중첩해 7뎁스까지 내려옴 (화면은 깊이를 제한하지 않음) */
export interface SearchNode {
  /** 트리 전체에서 유일한 값 (주소의 ?node= 로 사용) */
  id: string
  name: string
  /** 항목 종류 (예: Service, Table, Column) */
  type: string
  description?: string
  /** 업무 도메인. 없으면 상위 항목의 도메인을 따름 */
  domain?: string
  /** 소유자. 없으면 상위 항목의 소유자를 따름 */
  owner?: string
  /** 데이터 제품. 없으면 상위 항목의 데이터 제품을 따름 */
  product?: string
  /** 태그. 상위 항목의 태그도 함께 적용됨 */
  tags?: string[]
  /** 중요도 계층 (예: Tier1). 없으면 상위 항목의 계층을 따름 */
  tier?: string
  /** 인증 등급 (예: Gold). 없으면 상위 항목의 인증을 따름 */
  certification?: string
  /** 사용량 백분위수 (0~100, 클수록 많이 사용) */
  usagePercentile?: number
  children?: SearchNode[]
}

export interface SearchResult {
  tree: SearchNode[]
}

export const searchApi = {
  /** 검색어에 맞는 트리를 조회. 검색어가 빈 문자열이면 전체 트리 */
  search: (keyword: string, signal?: AbortSignal) =>
    http
      .get<SearchResult>('/search', { params: { q: keyword || undefined }, signal })
      .then((res) => res.data),
}
