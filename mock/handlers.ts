import { filterTree } from '../src/lib/searchNodes.ts'
import { accounts } from './data/accounts.ts'
import { adminPermissionRequests } from './data/adminPermissionRequests.ts'
import { domains } from './data/domains.ts'
import { grantedPermissions } from './data/grantedPermissions.ts'
import { permissionRequests } from './data/permissionRequests.ts'
import { searchTree } from './data/searchTree.ts'
import { user, users } from './data/user.ts'
import type { MockHandler, MockResponse } from './resolve.ts'

/** 신청을 승인하거나 반려. 메모리에만 남으므로 서버를 다시 시작하면 처음 상태로 돌아감 */
function processRequest(
  id: string | undefined,
  result: { status: 'active' } | { status: 'reject'; rejectReason: string },
): MockResponse {
  const request = adminPermissionRequests.find((item) => item.id === id)
  if (!request) return { status: 404, body: { message: '없는 신청 번호입니다.' } }
  if (request.status !== 'pending')
    return { status: 409, body: { message: '이미 처리된 신청입니다.' } }
  // sv-SE는 날짜를 YYYY-MM-DD로 표시
  const processedAt = new Date().toLocaleDateString('sv-SE')
  Object.assign(request, result, { processedAt, processedBy: users.ADMIN.name })
  return { status: 204 }
}

/**
 * 목업으로 응답할 API. 주소는 /api를 뺀 'METHOD /경로' 형식
 * 실제 API가 완성되면 그 줄만 지우면 됨 → 여기에 없는 요청은 백엔드(vite.config.ts의 proxy)로 전달됨
 */
export const handlers: Record<string, MockHandler> = {
  'GET /auth/me': () => ({ body: user }),
  'POST /auth/logout': () => ({ status: 204 }),

  'GET /domains': () => ({ body: domains }),
  'GET /search': ({ query }) => ({
    body: { tree: filterTree(searchTree, query.get('q') ?? '').items },
  }),

  'GET /granted-permissions': () => ({ body: grantedPermissions }),
  'GET /permission-requests': () => ({ body: permissionRequests }),
  'GET /permission-requests/:id': ({ params }) => {
    const request = permissionRequests.find((item) => item.id === params.id)
    return request ? { body: request } : { status: 404, body: { message: '없는 신청 번호입니다.' } }
  },
  // 신청은 성공으로 응답만 하고 저장하지 않음 (신청 현황에 추가되지 않음)
  'POST /permission-requests': () => ({ status: 201 }),

  'GET /admin/permission-requests': () => ({ body: adminPermissionRequests }),
  'POST /admin/permission-requests/:id/approve': ({ params }) =>
    processRequest(params.id, { status: 'active' }),
  'POST /admin/permission-requests/:id/reject': ({ params, body }) => {
    const rejectReason = (body as { reason?: string } | undefined)?.reason?.trim()
    if (!rejectReason) return { status: 400, body: { message: '반려 사유를 입력해 주세요.' } }
    return processRequest(params.id, { status: 'reject', rejectReason })
  },

  'GET /admin/accounts': () => ({ body: accounts }),
  // 역할도 메모리에만 남고, 로그인한 계정의 역할(data/user.ts)은 바뀌지 않음
  'PUT /admin/accounts/:id/role': ({ params, body }) => {
    const account = accounts.find((item) => item.id === params.id)
    if (!account) return { status: 404, body: { message: '없는 계정입니다.' } }
    const { role } = (body ?? {}) as { role?: unknown }
    if (role !== 'USER' && role !== 'ADMIN')
      return { status: 400, body: { message: '바꿀 수 없는 역할입니다.' } }
    account.role = role
    return { status: 204 }
  },
}
