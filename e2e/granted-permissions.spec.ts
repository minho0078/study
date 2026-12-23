import { test, expect } from '@playwright/test'

test('GNB 권한 메뉴에서 내 권한 목록으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '내 권한 목록' }).click()
  await expect(page).toHaveURL('/data/granted-permissions')
  await expect(page.locator('h1')).toHaveText('내 권한 목록')
})

test('마이페이지 메뉴에서 내 권한 목록으로 이동한다', async ({ page }) => {
  await page.goto('/mypage')
  await page
    .getByRole('navigation', { name: '마이페이지 메뉴' })
    .getByRole('link', { name: '내 권한 목록' })
    .click()
  await expect(page).toHaveURL('/data/granted-permissions')
  await expect(page.locator('h1')).toHaveText('내 권한 목록')
})

test('사용 기간에 따라 상태가 표시된다', async ({ page }) => {
  const row = (name: string) => page.getByRole('row').filter({ hasText: name })

  await page.clock.setFixedTime(new Date(2026, 11, 23, 15))
  await page.goto('/data/granted-permissions')
  await expect(row('orders')).toContainText('사용 중')
  await expect(row('crm')).toContainText('18일 남음')
  await expect(row('daily_sales')).toContainText('만료')

  // 종료일 당일까지는 사용할 수 있음
  await page.clock.setFixedTime(new Date(2027, 0, 10, 23))
  await page.reload()
  await expect(row('crm')).toContainText('오늘 만료')
  await page.clock.setFixedTime(new Date(2027, 0, 11, 0))
  await page.reload()
  await expect(row('crm').getByText('만료', { exact: true })).toBeVisible()
})

test('체크박스로 권한을 하나씩 또는 한꺼번에 선택할 수 있다', async ({ page }) => {
  await page.goto('/data/granted-permissions')
  const all = page.getByRole('checkbox', { name: '전체 선택' })
  const orders = page.getByRole('checkbox', { name: /orders 선택$/ })
  const crm = page.getByRole('checkbox', { name: /crm 선택$/ })

  await orders.check()
  await expect(page.getByText('1개 선택됨')).toBeVisible()
  await expect(all).not.toBeChecked()
  await expect(all).toHaveJSProperty('indeterminate', true)

  // 일부만 선택된 상태에서 누르면 모두 선택
  await all.click()
  await expect(page.getByText('3개 선택됨')).toBeVisible()
  await expect(crm).toBeChecked()

  await crm.uncheck()
  await expect(all).not.toBeChecked()
  await page.getByRole('button', { name: '선택 해제' }).click()
  await expect(orders).not.toBeChecked()
  await expect(page.getByText(/개 선택됨/)).toHaveCount(0)
})
