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

  it('신청을 승인·반려하면 신청한 사용자의 내역에도 반영된다', () => {
    const url = '/admin/permission-requests/P-1004'
    expect(resolveMock('POST', `${url}/reject`, { reason: ' ' })).toMatchObject({ status: 400 })
    expect(resolveMock('POST', `${url}/reject`, { reason: '사유' })).toEqual({ status: 204 })
    expect(resolveMock('GET', '/permission-requests/P-1004')).toMatchObject({
      body: { status: 'reject', rejectReason: '사유' },
    })
    expect(resolveMock('POST', `${url}/approve`)).toMatchObject({ status: 409 })
    expect(resolveMock('POST', '/admin/permission-requests/unknown/approve')).toMatchObject({
      status: 404,
    })
  })

  it('계정을 ADMIN으로 임명하면 계정 목록에 반영된다', () => {
    const url = '/admin/accounts/lee/role'
    expect(resolveMock('PUT', url, { role: 'SUPER_ADMIN' })).toMatchObject({ status: 400 })
    expect(resolveMock('PUT', url, { role: 'ADMIN' })).toEqual({ status: 204 })
    expect(resolveMock('GET', '/admin/accounts')?.body).toContainEqual(
      expect.objectContaining({ id: 'lee', role: 'ADMIN' }),
    )
    expect(resolveMock('PUT', '/admin/accounts/unknown/role', { role: 'ADMIN' })).toMatchObject({
      status: 404,
    })
  })
})
