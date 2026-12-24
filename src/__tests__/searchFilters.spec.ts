import { describe, expect, it } from 'vitest'
import { findNodePath } from '@/lib/searchNodes'
import { filterValues, mapFilters, matchesFilters, type SearchFilters } from '@/lib/searchFilters'
import { searchTree as tree } from '../../mock/data/searchTree'

const orders = findNodePath(tree, 'portal-mssql.commerce.sales.orders')
const orderId = findNodePath(tree, 'portal-mssql.commerce.sales.orders.order_id')
const filters = (value: Partial<SearchFilters>) => ({ ...mapFilters<string[]>(() => []), ...value })

describe('searchFilters', () => {
  it('상위 항목의 정보와 서비스를 따르고, 태그는 상위 항목의 것까지 모은다', () => {
    expect(mapFilters((key) => filterValues(orderId, key))).toEqual({
      product: ['주문 분석'],
      owner: ['주문팀'],
      tag: ['핵심 지표', '식별자'],
      tier: ['Tier1'],
      certification: ['Gold'],
      service: ['portal-mssql'],
      serviceType: ['mssql'],
    })
  })

  it('한 조건에서는 하나만, 조건끼리는 모두 맞아야 한다', () => {
    expect(matchesFilters(orders, filters({}))).toBe(true)
    expect(matchesFilters(orders, filters({ tier: ['Tier1', 'Tier2'] }))).toBe(true)
    const conflict = filters({ tier: ['Tier1'], owner: ['마케팅팀'] })
    expect(matchesFilters(orders, conflict)).toBe(false)
    expect(matchesFilters(orders, conflict, 'owner')).toBe(true)
  })
})
