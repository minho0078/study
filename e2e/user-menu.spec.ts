import { test, expect } from '@playwright/test'

test('GNB 프로필 메뉴에 사용자 정보와 마이페이지·다크 모드·로그아웃만 보인다', async ({ page }) => {
  await page.goto('/')
  const profile = page.getByRole('button', { name: /shadcn/ })
  await expect(profile).toContainText('m@example.com')
  await profile.click()

  const menu = page.getByRole('menu')
  await expect(menu).toContainText('shadcn')
  await expect(menu).toContainText('m@example.com')
  await expect(menu.locator('[role^="menuitem"]')).toHaveText([
    '마이페이지',
    '다크 모드',
    '로그아웃',
  ])

  await menu.getByRole('menuitem', { name: '마이페이지' }).click()
  await expect(page).toHaveURL('/mypage')
  await expect(page.locator('h1')).toHaveText('마이페이지')
})

test('GNB에서 로그아웃하면 로그아웃 API를 호출하고 로그인 화면으로 이동한다', async ({ page }) => {
  await page.route('**/api/auth/logout', (route) => route.fulfill({ status: 204 }))
  await page.goto('/')
  await page.getByRole('button', { name: /shadcn/ }).click()

  const logoutRequest = page.waitForRequest('**/api/auth/logout')
  await page.getByRole('menuitem', { name: '로그아웃' }).click()
  expect((await logoutRequest).method()).toBe('POST')
  await expect(page).toHaveURL('/login')
})

test('사용자 정보를 불러오지 못하면 GNB에 알리고 다시 시도할 수 있다', async ({ page }) => {
  let respond = () => {}
  const waiting = new Promise<void>((resolve) => (respond = resolve))
  await page.route('**/api/auth/me', async (route) => {
    await waiting
    await route.fulfill({ status: 502 })
  })
  await page.goto('/')
  const gnb = page.getByRole('banner')
  await expect(gnb.getByText('사용자 정보를 불러오는 중')).toBeAttached()
  respond()

  const retry = gnb.getByRole('button', { name: '사용자 정보 없음, 다시 시도' })
  await expect(retry).toContainText('사용자 정보 없음')
  await expect(gnb.getByRole('button', { name: '로그인' })).toHaveCount(0)
  // 좁은 화면에서는 아이콘만 보이고 화면 밖으로 넘치지 않음
  await page.setViewportSize({ width: 360, height: 800 })
  await expect(retry).toBeVisible()
  // 너비를 바꾼 직후에는 배치가 끝나지 않았을 수 있어 기다리며 잼
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.unroute('**/api/auth/me')
  await retry.click()
  await expect(gnb.getByRole('button', { name: /shadcn/ })).toBeVisible()
  await expect(retry).toHaveCount(0)
})

test('로그인하지 않았으면 GNB에 로그인 버튼이 보인다', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/search?q=orders')
  await page.getByRole('banner').getByRole('button', { name: '로그인' }).click()
  await expect(page).toHaveURL('/login?redirect=/search?q=orders')
  await expect(page.getByRole('button', { name: '사내 계정으로 로그인' })).toBeVisible()
})

test('마이페이지에서 사용자 정보를 불러오지 못하면 알리고 다시 시도할 수 있다', async ({
  page,
}) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 502 }))
  await page.goto('/mypage')
  const main = page.getByRole('main')
  await expect(main.getByRole('alert')).toContainText('사용자 정보를 불러오지 못했습니다.')

  await page.unroute('**/api/auth/me')
  await main.getByRole('button', { name: '다시 시도' }).click()
  await expect(main.getByText('m@example.com')).toBeVisible()
  await expect(main.getByRole('alert')).toHaveCount(0)
  // 같은 정보를 쓰는 GNB도 함께 갱신됨
  await expect(page.getByRole('banner').getByRole('button', { name: /shadcn/ })).toBeVisible()
})

test('로그인하지 않았으면 마이페이지에서 로그인 화면으로 갈 수 있다', async ({ page }) => {
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401 }))
  await page.goto('/mypage')
  await page.getByRole('main').getByRole('link', { name: '로그인' }).click()
  await expect(page).toHaveURL('/login?redirect=/mypage')
})

test('프로필 메뉴에서 다크 모드를 켜고 끌 수 있고, 새로고침해도 유지된다', async ({ page }) => {
  const html = page.locator('html')
  const pageColor = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await page.goto('/')
  await expect(html).not.toHaveClass(/dark/)
  const light = await pageColor()

  await page.getByRole('button', { name: /shadcn/ }).click()
  const toggle = page.getByRole('menuitemcheckbox', { name: '다크 모드' })
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await toggle.click()
  // 메뉴는 닫히지 않고 바로 적용됨
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await expect(html).toHaveClass(/dark/)
  expect(await pageColor()).not.toBe(light)

  // 새로고침해도, GNB가 없는 화면에서도 유지됨
  await page.reload()
  await expect(page.getByRole('button', { name: /shadcn/ })).toBeVisible()
  await expect(html).toHaveClass(/dark/)
  await page.goto('/login')
  await expect(page.getByText('관리자 페이지')).toBeVisible()
  await expect(html).toHaveClass(/dark/)

  await page.goto('/')
  await page.getByRole('button', { name: /shadcn/ }).click()
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-checked', 'false')
  await expect(html).not.toHaveClass(/dark/)
  expect(await pageColor()).toBe(light)
})
