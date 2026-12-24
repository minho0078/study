import { expect, it } from 'vitest'
import type { SearchNode } from '@/api/search'
import { filterTree } from '@/lib/searchNodes'

const tree: SearchNode[] = [
  {
    id: 'sales',
    name: 'sales',
    type: 'Schema',
    children: [
      {
        id: 'orders',
        name: 'orders',
        type: 'Table',
        description: '주문 내역',
        children: [
          { id: 'amount', name: 'amount', type: 'Column', description: '금액' },
          { id: 'memo', name: 'memo', type: 'Column' },
        ],
      },
      { id: 'refunds', name: 'refunds', type: 'Table', description: '환불 내역' },
    ],
  },
]
const ids = (nodes: SearchNode[] = []): string[] =>
  nodes.flatMap((node) => [node.id, ...ids(node.children)])
const search = (keyword: string) => ids(filterTree(tree, keyword).items)

it('찾은 항목의 상위 항목과 하위 항목을 함께 남긴다', () => {
  expect(search('Orders')).toEqual(['sales', 'orders', 'amount', 'memo'])
  expect(search('금액')).toEqual(['sales', 'orders', 'amount'])
  expect(search('내역 환불')).toEqual(['sales', 'refunds'])
  expect(search('없음')).toEqual([])
  expect(search('  ')).toEqual(ids(tree))
  expect(filterTree(tree, '금액').expanded).toEqual(['orders', 'sales'])
})
