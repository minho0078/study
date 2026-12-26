import type { Page } from '@playwright/test'
import { users } from '../mock/data/user'

/** 이 역할로 로그인한 것으로 처리 */
export const loginAs = (page: Page, role: keyof typeof users) =>
  page.route('**/api/auth/me', (route) => route.fulfill({ json: users[role] }))
