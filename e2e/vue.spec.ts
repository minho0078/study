import { test, expect } from '@playwright/test'

// See here how to get started:
// https://playwright.dev/docs/intro
test('루트 주소에서 메인 화면이 보인다', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('무엇을 찾고 계신가요?')
})

test('대시보드 주소에서 대시보드가 보인다', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.locator('h1')).toHaveText('대시보드')
})

test('사이드바에 대시보드 메뉴가 보인다', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('link', { name: '대시보드' })).toBeVisible()
})

test('로그인 페이지가 열린다', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByText('관리자 페이지')).toBeVisible()
  await expect(page.getByRole('button', { name: '사내 계정으로 로그인' })).toBeVisible()
})

test('만료된 세션으로 이동하면 안내 문구가 보인다', async ({ page }) => {
  await page.goto('/login?expired=1')
  await expect(page.getByText('세션이 만료되었습니다. 다시 로그인해 주세요.')).toBeVisible()
})

test('존재하지 않는 주소는 404 화면이 보인다', async ({ page }) => {
  await page.goto('/no-such-page')
  await expect(page.locator('h1')).toHaveText('페이지를 찾을 수 없습니다')

  await page.getByRole('button', { name: '홈으로' }).click()
  await expect(page).toHaveURL('/')
})
