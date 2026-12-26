import { test, expect, type Page } from '@playwright/test'
import { loginAs } from './roles'

const USER_PAGES = ['/data/permission-request', '/data/my-permissions', '/data/granted-permissions']
const ADMIN_PAGES = ['/admin/permission-requests', '/admin/permission-history']

const menu = (page: Page) => page.getByRole('navigation', { name: '주 메뉴' })

const SUPER_ADMIN_PAGES = ['/admin/accounts']

for (const { role, menus, allowed, blocked } of [
  {
    role: 'USER',
    menus: ['탐색', '권한'],
    allowed: USER_PAGES,
    blocked: [...ADMIN_PAGES, ...SUPER_ADMIN_PAGES],
  },
  {
    role: 'ADMIN',
    menus: ['탐색', '권한 관리'],
    allowed: ADMIN_PAGES,
    blocked: [...USER_PAGES, ...SUPER_ADMIN_PAGES],
  },
  {
    role: 'SUPER_ADMIN',
    menus: ['탐색', '권한 관리'],
    allowed: SUPER_ADMIN_PAGES,
    blocked: [...USER_PAGES, ...ADMIN_PAGES],
  },
] as const) {
  test(`${role}은 역할에 맞는 메뉴와 화면만 볼 수 있다`, async ({ page }) => {
    await loginAs(page, role)
    for (const path of ['/', '/search', '/mypage', ...allowed]) {
      await page.goto(path)
      await expect(menu(page).getByRole('button')).toHaveText([...menus])
      await expect(page).toHaveURL(path)
    }
    for (const path of blocked) {
      await page.goto(path)
      await expect(page.locator('h1')).toHaveText('접근 권한이 없습니다')
      await expect(page).toHaveURL(`/403?from=${path}`)
    }
  })
}

test('권한 신청을 하지 않는 역할의 마이페이지에는 내 권한 목록이 없다', async ({ page }) => {
  const link = page.getByRole('main').getByRole('link', { name: /내 권한 목록/ })
  await loginAs(page, 'ADMIN')
  await page.goto('/mypage')
  await expect(page.getByRole('main')).toContainText('admin@example.com')
  await expect(link).toHaveCount(0)

  await loginAs(page, 'USER')
  await page.reload()
  await expect(link).toBeVisible()
})

test('로그인하지 않고 역할이 필요한 화면을 열면 로그인 화면으로 이동한다', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/admin/permission-requests')
  await expect(page).toHaveURL('/login?redirect=/admin/permission-requests')
})

test('사용자 정보를 다시 불러와 역할을 알게 되면 볼 수 없는 화면을 막는다', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 502 }))
  await page.goto('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')
  await loginAs(page, 'ADMIN')
  await page.getByRole('button', { name: '사용자 정보 없음, 다시 시도' }).click()
  await expect(page.locator('h1')).toHaveText('접근 권한이 없습니다')
})
