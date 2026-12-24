import { expect, it } from 'vitest'
import { parseSearchSort, sortPaths, type SearchSort } from '@/lib/searchSort'

it('이름과 사용량으로 정렬하고, 사용량이 없는 데이터는 항상 뒤에 둔다', () => {
  const paths = [
    { name: 'b', usagePercentile: 0 },
    { name: 'c' },
    { name: 'a', usagePercentile: 90 },
    { name: 'd', usagePercentile: 0 },
  ].map((node) => [{ id: node.name, type: 'Table', ...node }])
  const names = (sort: SearchSort) =>
    sortPaths(paths, sort)
      .map((path) => path[0]!.name)
      .join('')
  expect(names('')).toBe('bcad')
  expect(names('name-asc')).toBe('abcd')
  expect(names('name-desc')).toBe('dcba')
  expect(names('usage-desc')).toBe('abdc')
  expect(names('usage-asc')).toBe('bdac')
  expect(parseSearchSort('unknown')).toBe('')
})
