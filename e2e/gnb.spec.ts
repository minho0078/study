import { test, expect } from '@playwright/test'

test('메인에서 검색하면 검색어와 함께 검색 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('데이터 & 레이크')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')

  await expect(page).toHaveURL(/\/search\?q=/)
  await expect(page.locator('h1')).toHaveText('‘데이터 & 레이크’ 검색 결과')
  await expect(page.getByRole('searchbox', { name: '검색어' })).toHaveValue('데이터 & 레이크')
})

test('빈 검색어로는 이동하지 않는다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('   ')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')
  await expect(page).toHaveURL('/')
})

test('GNB 검색 메뉴의 하위 메뉴로 메인과 검색 화면을 오갈 수 있다', async ({ page }) => {
  const gnb = page.getByRole('navigation', { name: '주 메뉴' })

  await page.goto('/')
  await gnb.getByRole('button', { name: '검색' }).click()
  await page.getByRole('menuitem', { name: '검색 결과' }).click()
  await expect(page).toHaveURL(/\/search$/)

  await gnb.getByRole('button', { name: '검색' }).click()
  await page.getByRole('menuitem', { name: '메인' }).click()
  await expect(page).toHaveURL('/')
})

test('GNB Data 메뉴에서 권한 신청 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: 'Data' })
    .click()
  await page.getByRole('menuitem', { name: '권한 신청', exact: true }).click()
  await expect(page).toHaveURL('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
})

test('GNB Data 메뉴에서 권한 신청 현황으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: 'Data' })
    .click()
  await page.getByRole('menuitem', { name: '권한 신청 현황' }).click()
  await expect(page).toHaveURL('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')

  await expect(page.getByRole('columnheader', { name: '상태' })).toBeVisible()
  for (const status of ['active', 'reject', 'pending']) {
    await expect(page.getByRole('cell', { name: status, exact: true }).first()).toBeVisible()
  }
})

test('권한 신청과 권한 신청 현황의 타이틀 위치가 같다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
  const request = await page.locator('h1').boundingBox()

  await page.goto('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')
  const status = await page.locator('h1').boundingBox()

  expect({ x: status?.x, y: status?.y }).toEqual({ x: request?.x, y: request?.y })
})
