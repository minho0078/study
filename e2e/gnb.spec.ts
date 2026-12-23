import { test, expect } from '@playwright/test'

test('메인에서 검색하면 검색어와 함께 검색 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('데이터 & 레이크')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')

  await expect(page).toHaveURL(/\/search\?q=/)
  await expect(page.locator('h1')).toHaveText('‘데이터 & 레이크’ 검색 결과')
  await expect(page.getByRole('searchbox')).toHaveCount(1)
  await expect(page.getByRole('searchbox', { name: '데이터 검색' })).toHaveValue('데이터 & 레이크')
})

test('빈 검색어로는 이동하지 않는다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('   ')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')
  await expect(page).toHaveURL('/')
})

test('GNB 탐색 메뉴로 검색 화면에 가고 로고로 메인에 돌아온다', async ({ page }) => {
  const gnb = page.getByRole('navigation', { name: '주 메뉴' })

  await page.goto('/')
  await gnb.getByRole('button', { name: '탐색' }).click()
  await expect(page.getByRole('link', { name: '메인' })).toHaveCount(0)
  await page.getByRole('link', { name: '에스테이트 탐색' }).click()
  await expect(page).toHaveURL(/\/search$/)

  await page.getByRole('link', { name: 'Portal' }).click()
  await expect(page).toHaveURL('/')
})

test('GNB Data 메뉴에서 권한 신청 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: 'Data' })
    .click()
  await page.getByRole('link', { name: '권한 신청', exact: true }).click()
  await expect(page).toHaveURL('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
})

test('GNB Data 메뉴에서 권한 신청 현황으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: 'Data' })
    .click()
  await page.getByRole('link', { name: '권한 신청 현황' }).click()
  await expect(page).toHaveURL('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')

  await expect(page.getByRole('columnheader', { name: '상태' })).toBeVisible()
  for (const status of ['active', 'reject', 'pending']) {
    await expect(page.getByRole('cell', { name: status, exact: true }).first()).toBeVisible()
  }
})

test('권한 신청 양식은 가운데에 있고 타이틀은 권한 신청 현황과 위치가 같다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
  const request = await page.locator('h1').boundingBox()

  // 신청 양식은 화면 가운데에 위치
  const form = (await page.locator('main form').boundingBox())!
  expect(form.x + form.width / 2).toBeCloseTo(1440 / 2, 0)

  await page.goto('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')
  const status = await page.locator('h1').boundingBox()

  expect({ x: status?.x, y: status?.y }).toEqual({ x: request?.x, y: request?.y })
})

test('GNB 메가메뉴는 Esc를 누르거나 바깥을 누르면 닫힌다', async ({ page }) => {
  await page.goto('/')
  const trigger = page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: 'Data' })
  const link = page.getByRole('link', { name: '권한 신청 현황' })

  await trigger.click()
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(link).toBeVisible()
  await page.getByRole('searchbox', { name: '검색어' }).click()
  await expect(link).toBeHidden()
})

test('메인에서는 본문 검색창만 보이고 Ctrl+K로 초점이 간다', async ({ page }) => {
  await page.goto('/')
  const search = page.getByRole('searchbox', { name: '검색어' })
  await expect(search).toBeVisible()
  await expect(page.getByRole('searchbox')).toHaveCount(1)

  await page.keyboard.press('Control+k')
  await expect(search).toBeFocused()
})

test('Ctrl+K로 상단 검색창에서 검색어를 바꿔 검색할 수 있다', async ({ page }) => {
  await page.goto('/search?q=orders')
  const search = page.getByRole('searchbox', { name: '데이터 검색' })
  await expect(search).toHaveValue('orders')

  await page.keyboard.press('Control+k')
  await expect(search).toBeFocused()
  await page.keyboard.type('sales')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/search?q=sales')

  await page.goBack()
  await expect(search).toHaveValue('orders')
})

test('좁은 화면의 검색 화면에서는 본문 검색창만 보인다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/search?q=orders')
  const search = page.getByRole('searchbox', { name: '검색어' })
  await expect(search).toHaveValue('orders')
  await expect(page.getByRole('searchbox')).toHaveCount(1)

  await page.keyboard.press('Control+k')
  await expect(search).toBeFocused()
})
