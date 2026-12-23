import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SearchNode } from '@/api/search'
import { getTreeStatus } from '@/lib/permissionStatus'

const node = (id: string, children?: SearchNode[]): SearchNode => ({
  id,
  name: id,
  type: 'Table',
  children,
})
const tree = [node('sales', [node('orders', [node('order_id')]), node('daily')]), node('crm')]
const grant = (target: string, startDate: string, endDate: string) => ({
  id: `${target}-${endDate}`,
  target,
  path: [target],
  dataType: 'Table',
  startDate,
  endDate,
})
const labels = (...args: Parameters<typeof getTreeStatus>) =>
  Object.fromEntries([...getTreeStatus(...args)].map(([id, { label }]) => [id, label]))

describe('getTreeStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 23, 15) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('상위와 하위 권한이 모두 있으면 더 오래 남은 쪽을 표시한다', () => {
    const short = grant('orders', '2026-12-01', '2027-01-10')
    expect(labels(tree, [short], [])).toEqual({ orders: '18일 남음', order_id: '18일 남음' })
    expect(labels(tree, [short, grant('sales', '2026-12-01', '2027-12-31')], [])).toEqual({
      sales: '사용 중',
      orders: '사용 중',
      order_id: '사용 중',
      daily: '사용 중',
    })
    // 하위 권한이 더 길면 하위만 그 기간으로 표시
    expect(
      labels(
        tree,
        [grant('orders', '2026-12-01', '2027-12-31'), grant('sales', '2026-12-01', '2027-01-10')],
        [],
      ),
    ).toMatchObject({ sales: '18일 남음', orders: '사용 중', daily: '18일 남음' })
  })

  it('아직 시작하지 않은 권한이 더 길어도 지금 쓸 수 있는 권한을 표시한다', () => {
    const upcoming = grant('sales', '2027-02-01', '2027-12-31')
    const current = grant('orders', '2026-12-01', '2027-01-10')
    expect(labels(tree, [upcoming, current], [])).toMatchObject({
      sales: '사용 예정',
      orders: '18일 남음',
      daily: '사용 예정',
    })
  })

  it('만료된 권한은 무시하고, 신청 중이면 하위까지 검토 중으로 표시한다', () => {
    const expired = grant('crm', '2026-01-01', '2026-11-30')
    const current = grant('orders', '2026-12-01', '2027-12-31')
    expect(labels(tree, [expired, current], ['sales'])).toEqual({
      sales: '검토 중',
      orders: '사용 중',
      order_id: '사용 중',
      daily: '검토 중',
    })
  })
})
