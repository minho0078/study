import type { SearchNode } from '@/api/search'
import { inheritedValue } from './exploreTree'

/** '데이터 자산들' 옆에 표시하는 탐색 조건. key는 주소의 쿼리 이름으로도 사용 */
export const SEARCH_FILTERS = [
  { key: 'product', menuLabel: '데이터 제품들', label: '데이터 제품' },
  { key: 'owner', menuLabel: '소유자들', label: '소유자' },
  { key: 'tag', menuLabel: '태그', label: '태그' },
  { key: 'tier', menuLabel: '계층', label: '계층' },
  { key: 'certification', menuLabel: '인증', label: '인증' },
  { key: 'service', menuLabel: '서비스', label: '서비스' },
  { key: 'serviceType', menuLabel: '서비스 유형', label: '서비스 유형' },
] as const
export type SearchFilterKey = (typeof SEARCH_FILTERS)[number]['key']

/** 조건별로 고른 값 */
export type SearchFilters = Record<SearchFilterKey, string[]>

const NODE_TYPES = { service: 'Service', serviceType: 'ServiceType' } as const

/** 항목(최상위부터의 경로)이 조건별로 가진 값 */
export function filterValues(path: SearchNode[], key: SearchFilterKey): string[] {
  if (key === 'service' || key === 'serviceType') {
    return path.filter((node) => node.type === NODE_TYPES[key]).map((node) => node.name)
  }
  // 태그는 여러 개를 붙일 수 있으므로 상위 항목의 태그까지 모두 해당
  if (key === 'tag') return [...new Set(path.flatMap((node) => node.tags ?? []))]
  const value = inheritedValue(path, key)
  return value ? [value] : []
}

/** 한 조건 안에서는 하나라도 맞으면, 조건끼리는 모두 맞아야 해당 (except 조건은 확인하지 않음) */
export const matchesFilters = (
  path: SearchNode[],
  filters: SearchFilters,
  except?: SearchFilterKey,
) =>
  SEARCH_FILTERS.every(
    ({ key }) =>
      key === except ||
      !filters[key].length ||
      filterValues(path, key).some((value) => filters[key].includes(value)),
  )

/** 조건마다 값을 만들어 묶음 */
export const mapFilters = <T>(value: (key: SearchFilterKey) => T) =>
  Object.fromEntries(SEARCH_FILTERS.map(({ key }) => [key, value(key)])) as Record<
    SearchFilterKey,
    T
  >
