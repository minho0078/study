import { test, expect } from '@playwright/test'

// GNB와 사이드바가 같은 프로필 메뉴를 사용
for (const { place, path } of [
  { place: 'GNB', path: '/' },
  { place: '사이드바', path: '/sidebar' },
]) {
  test(`${place} 프로필 메뉴에 사용자 정보와 마이페이지·로그아웃만 보인다`, async ({ page }) => {
    await page.goto(path)
    const profile = page.getByRole('button', { name: /shadcn/ })
    await expect(profile).toContainText('m@example.com')
    await profile.click()

    const menu = page.getByRole('menu')
    await expect(menu).toContainText('shadcn')
    await expect(menu).toContainText('m@example.com')
    await expect(menu.getByRole('menuitem')).toHaveText(['마이페이지', '로그아웃'])

    await menu.getByRole('menuitem', { name: '마이페이지' }).click()
    await expect(page).toHaveURL('/mypage')
    await expect(page.locator('h1')).toHaveText('마이페이지')
  })

  test(`${place}에서 로그아웃하면 로그아웃 API를 호출하고 로그인 화면으로 이동한다`, async ({
    page,
  }) => {
    await page.route('**/api/auth/logout', (route) => route.fulfill({ status: 204 }))
    await page.goto(path)
    await page.getByRole('button', { name: /shadcn/ }).click()

    const logoutRequest = page.waitForRequest('**/api/auth/logout')
    await page.getByRole('menuitem', { name: '로그아웃' }).click()
    expect((await logoutRequest).method()).toBe('POST')
    await expect(page).toHaveURL('/login')
  })
}
