import { test, expect, type Page } from '@playwright/test'
import { accounts as mockAccounts } from '../mock/data/accounts'
import { loginAs } from './roles'

/** 다른 테스트에 영향을 주지 않도록 테스트마다 따로 둔 목록으로 응답 */
async function mockAccountApi(page: Page) {
  const accounts = structuredClone(mockAccounts)
  const calls: unknown[] = []
  await page.route('**/api/admin/accounts', (route) => route.fulfill({ json: accounts }))
  await page.route('**/api/admin/accounts/*/role', (route) => {
    const id = new URL(route.request().url()).pathname.split('/').at(-2)
    const { role } = route.request().postDataJSON()
    calls.push([route.request().method(), id, role])
    accounts.find((account) => account.id === id)!.role = role
    return route.fulfill({ status: 204 })
  })
  return calls
}

const row = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name }).first()

test.beforeEach(({ page }) => loginAs(page, 'SUPER_ADMIN'))

test('메뉴에서 ADMIN 관리로 가서 USER를 ADMIN으로 임명한다', async ({ page }) => {
  const calls = await mockAccountApi(page)
  await page.goto('/')
  await page.getByRole('button', { name: '권한 관리' }).click()
  await expect(page.getByRole('link', { name: '권한 요청 목록' })).toHaveCount(0)
  await page.getByRole('link', { name: 'ADMIN 관리' }).click()
  await expect(page).toHaveURL('/admin/accounts')
  await expect(page.locator('h1')).toHaveText('ADMIN 관리')
  await expect(page.getByRole('button', { name: 'ADMIN 2' })).toBeVisible()

  // 확인하기 전에는 바꾸지 않고, 취소하면 누르던 버튼으로 돌아감
  const appoint = page.getByRole('button', { name: '이서연 ADMIN 임명' })
  await appoint.click()
  await expect(page.getByText('이서연 님을 ADMIN으로 임명할까요?')).toBeVisible()
  await page.getByRole('button', { name: '취소' }).click()
  await expect(appoint).toBeFocused()
  expect(calls).toEqual([])

  await appoint.click()
  await page.getByRole('button', { name: '임명하기' }).click()
  await expect(page.getByText('이서연 님을 ADMIN으로 임명했습니다.')).toBeVisible()
  await expect(row(page, '이서연').getByRole('cell').nth(2)).toHaveText('ADMIN')
  await expect(page.getByRole('button', { name: 'ADMIN 3' })).toBeVisible()
  await expect(page.getByRole('button', { name: '임명하기' })).toHaveCount(0)
  expect(calls).toEqual([['PUT', 'lee', 'ADMIN']])
})

test('ADMIN을 해제하면 USER로 돌아간다', async ({ page }) => {
  const calls = await mockAccountApi(page)
  await page.goto('/admin/accounts')
  await page.getByRole('button', { name: 'ADMIN 2' }).click()
  await page.getByRole('button', { name: '강민지 ADMIN 해제' }).click()
  await page.getByRole('button', { name: '해제하기' }).click()
  await expect(page.getByText('강민지 님을 ADMIN에서 해제했습니다.')).toBeVisible()
  await expect(page.getByRole('button', { name: '강민지 ADMIN 해제' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'ADMIN 1' })).toBeVisible()
  expect(calls).toEqual([['PUT', 'kang', 'USER']])
})

test('계정을 검색하고 역할별로 골라 볼 수 있다', async ({ page }) => {
  await mockAccountApi(page)
  await page.goto('/admin/accounts')
  const buttons = page.getByRole('cell').getByRole('button')
  await expect(buttons).toHaveCount(10)
  await page.getByRole('button', { name: '2페이지' }).click()
  await expect(buttons).toHaveCount(4)

  const search = page.getByRole('searchbox', { name: '계정 검색' })
  await search.fill('데이터플랫폼팀')
  await expect(buttons).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'USER 0' })).toBeVisible()
  await search.fill('SEOYEON@')
  await expect(row(page, '이서연')).toBeVisible()
  await expect(buttons).toHaveCount(1)
  await search.fill('없는 사람')
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible()
})

test('계정, 부서, 역할로 정렬할 수 있다', async ({ page }) => {
  await mockAccountApi(page)
  await page.goto('/admin/accounts')
  const names = page.locator('tbody tr td:first-child p:first-child')
  const header = (name: string) => page.getByRole('columnheader', { name, exact: true })
  const sortBy = (name: string) => header(name).getByRole('button').click()
  const second = page.getByRole('button', { name: '2페이지' })
  await expect(names.first()).toHaveText('김관리')

  await second.click()
  await sortBy('계정')
  await expect(header('계정')).toHaveAttribute('aria-sort', 'ascending')
  // 정렬하면 첫 페이지로 돌아감
  await expect(names).toHaveCount(10)
  await expect(names.first()).toHaveText('강민지')
  await sortBy('계정')
  await expect(header('계정')).toHaveAttribute('aria-sort', 'descending')
  await expect(names.nth(1)).toHaveText('한지호')

  // 같은 부서는 이름순이고, 부서가 없는 계정은 어느 방향이든 맨 뒤
  await sortBy('부서')
  await expect(header('계정')).toHaveAttribute('aria-sort', 'none')
  for (const expected of [
    ['남지우', '정하늘', '강민지', '김관리'],
    ['권태윤', '한지호', '배수아', '문서준'],
  ]) {
    for (const [index, name] of expected.entries()) await expect(names.nth(index)).toHaveText(name)
    await second.click()
    await expect(names.last()).toHaveText('shadcn')
    await sortBy('부서')
  }

  await sortBy('역할')
  await expect(names.nth(0)).toHaveText('강민지')
  await expect(names.nth(1)).toHaveText('김관리')
  await sortBy('역할')
  await second.click()
  await expect(names.last()).toHaveText('김관리')

  // 역할을 하나만 골라 보면 역할로는 정렬하지 않음
  await page.getByRole('button', { name: 'USER 12' }).click()
  await expect(header('역할').getByRole('button')).toHaveCount(0)
  await expect(header('계정').getByRole('button')).toBeVisible()
})

test('역할을 바꾸지 못하면 이유를 알리고 역할은 그대로다', async ({ page }) => {
  await mockAccountApi(page)
  await page.route('**/api/admin/accounts/*/role', (route) =>
    route.fulfill({ status: 404, json: { message: '없는 계정입니다.' } }),
  )
  await page.goto('/admin/accounts')
  await page.getByRole('button', { name: '박준호 ADMIN 임명' }).click()
  await page.getByRole('button', { name: '임명하기' }).click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('없는 계정입니다.')
  await expect(row(page, '박준호').getByRole('cell').nth(2)).toHaveText('USER')
})

test('좁은 화면에서도 옆으로 넘치지 않는다', async ({ page }) => {
  await mockAccountApi(page)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/admin/accounts')
  await page.getByRole('button', { name: '이서연 ADMIN 임명' }).click()
  await expect(page.getByRole('button', { name: '임명하기' })).toBeVisible()
  const overflow = await page.locator('table').evaluate((el) => {
    const box = el.parentElement!
    return box.scrollWidth - box.clientWidth
  })
  expect(overflow).toBe(0)
  expect(await page.locator('[data-scroll-area]').evaluate((el) => el.scrollWidth)).toBe(360)
})
