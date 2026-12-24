import type { SearchNode } from '@/api/search'

/** 탐색 결과의 정렬 방법. value는 주소의 ?sort= 값으로도 사용하고, 빈 값은 트리에 있는 순서 */
export const SEARCH_SORTS = [
  { value: '', label: '기본 순서' },
  { value: 'name-asc', label: '이름 오름차순' },
  { value: 'name-desc', label: '이름 내림차순' },
  { value: 'usage-desc', label: '사용량 높은 순' },
  { value: 'usage-asc', label: '사용량 낮은 순' },
] as const
export type SearchSort = (typeof SEARCH_SORTS)[number]['value']

/** 주소의 ?sort= 값. 모르는 값이면 기본 순서 */
export const parseSearchSort = (value: string): SearchSort =>
  SEARCH_SORTS.find((sort) => sort.value === value)?.value ?? ''

/** 결과(최상위부터의 경로)를 정렬. 값이 같으면 원래 순서를 유지 */
export function sortPaths(paths: SearchNode[][], sort: SearchSort): SearchNode[][] {
  if (!sort) return paths
  const direction = sort.endsWith('desc') ? -1 : 1
  return [...paths].sort((pathA, pathB) => {
    const a = pathA.at(-1)!
    const b = pathB.at(-1)!
    if (sort.startsWith('name')) return a.name.localeCompare(b.name, 'ko') * direction
    // 사용량 정보가 없는 데이터는 방향과 관계없이 맨 뒤에 표시
    if (a.usagePercentile === undefined || b.usagePercentile === undefined) {
      return Number(a.usagePercentile === undefined) - Number(b.usagePercentile === undefined)
    }
    return (a.usagePercentile - b.usagePercentile) * direction
  })
}
