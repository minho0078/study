import { describe, expect, it } from 'vitest'
import { resolveMock } from '../../mock/resolve'

describe('resolveMock', () => {
  it('주소의 값과 검색어를 넘겨 응답한다', () => {
    expect(resolveMock('GET', '/permission-requests/P-1002')).toMatchObject({
      body: { id: 'P-1002' },
    })
    expect(resolveMock('GET', '/permission-requests/unknown')).toMatchObject({ status: 404 })
    expect(resolveMock('POST', '/permission-requests')).toEqual({ status: 201 })
    expect(resolveMock('GET', `/search?q=${encodeURIComponent('없는 데이터')}`)).toEqual({
      body: { tree: [] },
    })
  })

  it('등록하지 않은 API는 백엔드로 넘어가도록 응답하지 않는다', () => {
    expect(resolveMock('GET', '/test')).toBeUndefined()
    expect(resolveMock('DELETE', '/permission-requests')).toBeUndefined()
    expect(resolveMock('GET', '/permission-requests/P-1002/comments')).toBeUndefined()
  })
})
