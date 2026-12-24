import { filterTree } from '../src/lib/searchNodes.ts'
import { domains } from './data/domains.ts'
import { grantedPermissions } from './data/grantedPermissions.ts'
import { permissionRequests } from './data/permissionRequests.ts'
import { searchTree } from './data/searchTree.ts'
import { user } from './data/user.ts'
import type { MockHandler } from './resolve.ts'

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
}
