import { describe, expect, it } from 'vitest'
import { findNodePath } from '@/lib/searchNodes'
import {
  buildExploreTree,
  exploreNodeId,
  matchesDomains,
  parseAssetTypes,
  exploreTargetQuery,
} from '@/lib/exploreTree'
import { searchTree as tree } from '../../mock/data/searchTree'

const { items, counts, groups } = buildExploreTree(tree)
const sales = 'portal-mssql.commerce.sales'

describe('exploreTree', () => {
  it('테이블과 열을 묶고 상위 항목까지 개수를 합친다', () => {
    const children = findNodePath(items, sales).at(-1)!.children!
    expect(children.map(({ id, name }) => [name, counts.get(id)])).toEqual([
      ['테이블들', 2],
      ['열들', 3],
    ])
    expect(counts.get('database')).toBe(91)
    expect(counts.get('database.mssql')).toBe(37)
    expect(counts.get('portal-mssql.inventory')).toBe(0)
  })

  it('고른 도메인에 속하는 테이블과 열만 센다', () => {
    const count = (...domains: string[]) =>
      buildExploreTree(tree, (path) => matchesDomains(path, domains)).counts.get('database')
    expect(count('도메인1')).toBe(29)
    expect(count('도메인2')).toBe(26)
    expect(count('도메인 없음')).toBe(36)
    expect(count('도메인 없음', '도메인2')).toBe(62)
  })

  it('선택한 위치와 유형에 맞는 트리 항목을 찾는다', () => {
    const id = (node: string, ...types: Parameters<typeof exploreNodeId>[1]) =>
      exploreNodeId(findNodePath(tree, node), types, groups)
    expect(id('')).toBe('')
    expect(id(sales)).toBe(sales)
    expect(id(sales, 'Table')).toBe(`${sales}::Table`)
    expect(id(sales, 'Table', 'Column')).toBe(sales)
    expect(id('database.mssql', 'Table')).toBe('database.mssql')
    expect(id(`${sales}.orders`)).toBe(`${sales}::Table`)
    expect(id(`${sales}.orders.status`)).toBe(`${sales}::Column`)
  })

  it('주소의 유형 값에서 모르는 값과 중복을 뺀다', () => {
    expect(parseAssetTypes('Table,Foo,Database,Table')).toEqual(['Database', 'Table'])
    expect(parseAssetTypes('')).toEqual([])
  })
})

describe('exploreTargetQuery', () => {
  it('테이블과 열은 바로 위 항목에서 선택하고, 나머지는 그 위치를 연다', () => {
    const query = (id: string, type: string, name: string) =>
      exploreTargetQuery({ id, type, path: ['상위', name] })
    expect(query('db.sales.orders', 'Table', 'orders')).toEqual({
      node: 'db.sales',
      asset: 'db.sales.orders',
    })
    expect(query('db.sales.v1.orders', 'Table', 'v1.orders')).toMatchObject({ node: 'db.sales' })
    expect(query('db.sales.orders.id', 'Column', 'id')).toMatchObject({ node: 'db.sales.orders' })
    expect(query('db.sales', 'Schema', 'sales')).toEqual({ node: 'db.sales' })
  })
})
