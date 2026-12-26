import type { SearchNode } from '@/api/search'
import { inheritedValue, shownParents } from './exploreTree'

const SORT_KEYS = ['name', 'group', 'domain', 'owner', 'usage'] as const
export type SearchSortKey = (typeof SORT_KEYS)[number]
/** 탐색 결과의 정렬 방법. 주소의 ?sort= 값으로도 사용하고, 빈 값은 트리에 있는 순서 */
export type SearchSort = '' | `${SearchSortKey}-${'asc' | 'desc'}`

/** 제목을 누를 때마다 차례로 바뀌는 정렬 방법. 사용량은 많이 쓰는 데이터부터 찾으므로 높은 순이 먼저 */
const sortCycle = (key: SearchSortKey): SearchSort[] =>
  key === 'usage' ? ['usage-desc', 'usage-asc', ''] : [`${key}-asc`, `${key}-desc`, '']

/** 제목을 눌렀을 때의 다음 정렬 방법. 다른 제목으로 정렬 중이었으면 처음부터 */
export const nextSearchSort = (key: SearchSortKey, current: SearchSort): SearchSort => {
  const cycle = sortCycle(key)
  return cycle[(current ? cycle.indexOf(current) : -1) + 1] ?? ''
}

/** 주소의 ?sort= 값. 모르는 값이면 기본 순서 */
export const parseSearchSort = (value: string): SearchSort =>
  SORT_KEYS.flatMap(sortCycle).find((sort) => sort === value) ?? ''

/** 앞에서부터 차례로 비교할 값. 값이 없으면 빈 배열 */
const sortValues = (path: SearchNode[], key: SearchSortKey): (string | number)[] => {
  // 그룹은 항목에 보이는 경로 전체. 경로가 똑같은 항목끼리 모임
  if (key === 'group') return shownParents(path).map(({ name }) => name)
  const value = {
    name: path.at(-1)!.name,
    domain: inheritedValue(path, 'domain'),
    owner: inheritedValue(path, 'owner'),
    usage: path.at(-1)!.usagePercentile,
  }[key]
  return value === undefined ? [] : [value]
}

const compareValues = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'ko')

/** 결과(최상위부터의 경로)를 정렬. 값이 같으면 원래 순서를 유지 */
export function sortPaths(paths: SearchNode[][], sort: SearchSort): SearchNode[][] {
  if (!sort) return paths
  const direction = sort.endsWith('desc') ? -1 : 1
  const key = SORT_KEYS.find((item) => sort.startsWith(item))!
  return paths
    .map((path) => ({ path, values: sortValues(path, key) }))
    .sort(({ values: a }, { values: b }) => {
      // 값이 없는 데이터는 방향과 관계없이 맨 뒤에 표시
      if (!a.length || !b.length) return Number(!a.length) - Number(!b.length)
      const index = a.findIndex((value, i) => value !== b[i])
      if (index < 0 || index >= b.length) return (a.length - b.length) * direction
      return compareValues(a[index]!, b[index]!) * direction
    })
    .map(({ path }) => path)
}
