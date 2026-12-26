import { expect, it } from 'vitest'
import { nextSearchSort, parseSearchSort, sortPaths, type SearchSort } from '@/lib/searchSort'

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

it('도메인과 소유자는 상위 항목의 값으로 정렬하고, 값이 없으면 항상 뒤에 둔다', () => {
  const parent = { id: 'p', name: 'p', type: 'Schema', domain: '도메인1', owner: '나팀' }
  const node = (name: string, rest = {}) => ({ id: name, name, type: 'Table', ...rest })
  const paths = [
    [node('a')],
    [parent, node('b')],
    [parent, node('c', { domain: '도메인2', owner: '가팀' })],
    [parent, node('d')],
  ]
  const names = (sort: SearchSort) =>
    sortPaths(paths, sort)
      .map((path) => path.at(-1)!.name)
      .join('')
  expect(names('domain-asc')).toBe('bdca')
  expect(names('domain-desc')).toBe('cbda')
  expect(names('owner-asc')).toBe('cbda')
  expect(names('owner-desc')).toBe('bdca')
})

it('같은 제목을 누르면 방향이 바뀌고 세 번째에 기본 순서로 돌아간다', () => {
  expect(nextSearchSort('owner', '')).toBe('owner-asc')
  expect(nextSearchSort('owner', 'owner-asc')).toBe('owner-desc')
  expect(nextSearchSort('owner', 'owner-desc')).toBe('')
  expect(nextSearchSort('usage', 'owner-desc')).toBe('usage-desc')
  expect(nextSearchSort('usage', 'usage-desc')).toBe('usage-asc')
})

it('그룹은 경로가 똑같은 항목끼리 모으고, 같은 그룹에서는 원래 순서를 유지한다', () => {
  const node = (type: string, name: string) => ({ id: name, name, type })
  const category = [node('Category', '데이터베이스'), node('ServiceType', 'z')]
  const sales = [...category, node('Service', 'b'), node('Database', 'x'), node('Schema', 'sales')]
  const paths = [
    [...sales, node('Table', 't2')],
    [...sales, node('Table', 't2'), node('Column', 'c2')],
    [...sales, node('Table', 't1')],
    [...sales, node('Table', 't1'), node('Column', 'c1')],
    [
      ...category,
      node('Service', 'b'),
      node('Database', 'x'),
      node('Schema', 'hr'),
      node('Table', 'h'),
    ],
    [
      node('Category', '데이터베이스'),
      node('Service', 'a'),
      node('Schema', 'z'),
      node('Table', 'a1'),
    ],
    [node('Table', 'none')],
  ]
  const names = (sort: SearchSort) => sortPaths(paths, sort).map((path) => path.at(-1)!.name)
  expect(names('group-asc')).toEqual(['a1', 'h', 't2', 't1', 'c1', 'c2', 'none'])
  expect(names('group-desc')).toEqual(['c2', 'c1', 't2', 't1', 'h', 'a1', 'none'])
})
