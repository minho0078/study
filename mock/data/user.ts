import type { Role, User } from '../../src/api/auth.ts'

/** 로그인한 것으로 볼 역할. 다른 역할의 화면을 보려면 바꾸고 저장 (개발 서버는 자동으로 다시 시작됨) */
const MOCK_ROLE: Role = 'USER'

export const users: Record<Role, User> = {
  USER: { id: 'sample', name: 'shadcn', email: 'm@example.com', roles: ['USER'] },
  ADMIN: { id: 'admin', name: '김관리', email: 'admin@example.com', roles: ['ADMIN'] },
  SUPER_ADMIN: {
    id: 'super',
    name: '최고관리자',
    email: 'super@example.com',
    roles: ['SUPER_ADMIN'],
  },
}

export const user = users[MOCK_ROLE]
