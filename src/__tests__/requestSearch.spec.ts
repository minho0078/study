import { describe, expect, it } from 'vitest'
import { searchRequests } from '@/lib/requestSearch'
import { adminPermissionRequests } from '../../mock/data/adminPermissionRequests'

const find = (keyword: string) =>
  searchRequests(adminPermissionRequests, keyword).map(({ id }) => id)

describe('searchRequests', () => {
  it('신청자, 대상 데이터, 사유, 신청 번호로 찾는다', () => {
    expect(find('이서연')).toEqual(['R-2006'])
    expect(find('고객지원팀')).toEqual(['R-2005', 'R-2004'])
    expect(find('JUNHO@')).toEqual(['R-2007', 'R-2003'])
    expect(find('daily_sales')).toEqual(['R-2006'])
    expect(find('문의 유형')).toEqual(['R-2005'])
    expect(find('r-2004')).toEqual(['R-2004'])
    expect(find('필요한 테이블만')).toEqual(['R-2003'])
  })

  it('띄어 쓴 단어는 모두 있어야 하고, 화면의 경로를 그대로 넣어도 찾는다', () => {
    expect(find('박준호 coupons')).toEqual(['R-2007'])
    expect(find('박준호 orders')).toEqual([])
    expect(find('데이터베이스 / trino / portal-trino / marketing / campaign / segments')).toEqual([
      'P-0993',
    ])
    expect(find('  ')).toHaveLength(adminPermissionRequests.length)
  })
})
