import type { Account } from '../../src/api/accounts.ts'
import { requesters } from './adminPermissionRequests.ts'
import { users } from './user.ts'

const base = ({ id, name, email }: (typeof users)['USER']) => ({ id, name, email })

export const accounts: Account[] = [
  { ...base(users.ADMIN), department: '데이터플랫폼팀', role: 'ADMIN' },
  { ...base(users.USER), role: 'USER' },
  { id: 'lee', ...requesters.LEE, role: 'USER' },
  { id: 'park', ...requesters.PARK, role: 'USER' },
  { id: 'jung', ...requesters.JUNG, role: 'USER' },
  {
    id: 'kang',
    name: '강민지',
    email: 'minji@example.com',
    department: '데이터플랫폼팀',
    role: 'ADMIN',
  },
  { id: 'ko', name: '고은별', email: 'eunbyeol@example.com', department: '마케팅팀', role: 'USER' },
  { id: 'kwon', name: '권태윤', email: 'taeyun@example.com', department: '재무팀', role: 'USER' },
  { id: 'nam', name: '남지우', email: 'jiwoo@example.com', department: '고객지원팀', role: 'USER' },
  { id: 'moon', name: '문서준', email: 'seojun@example.com', department: '물류팀', role: 'USER' },
  { id: 'bae', name: '배수아', email: 'sua@example.com', department: '인사팀', role: 'USER' },
  { id: 'song', name: '송도현', email: 'dohyun@example.com', department: '물류팀', role: 'USER' },
  {
    id: 'yoon',
    name: '윤채원',
    email: 'chaewon@example.com',
    department: '매출분석팀',
    role: 'USER',
  },
  { id: 'han', name: '한지호', email: 'jiho@example.com', department: '재무팀', role: 'USER' },
]
