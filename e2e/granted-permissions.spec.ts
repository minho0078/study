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

test('선택한 권한의 기간 연장을 신청할 수 있다', async ({ page }) => {
  await page.route('**/api/permission-requests', (route) => route.fulfill({ status: 201 }))
  await page.goto('/data/granted-permissions')
  await expect(page.getByRole('link', { name: '기간 연장 신청' })).toHaveCount(0)
  await page.getByRole('checkbox', { name: /orders 선택$/ }).check()
  await page.getByRole('checkbox', { name: /crm 선택$/ }).check()
  await page.getByRole('link', { name: '기간 연장 신청' }).click()

  // 데이터와 권한 종류가 채워져 있어 기간과 사유만 입력
  await expect(page.locator('h1')).toHaveText('권한 신청')
  const targets = page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
  await expect(targets).toHaveCount(2)
  await expect(page.getByRole('checkbox', { name: '조회' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: '수정' })).not.toBeChecked()
  await page.getByLabel('사용 종료일').fill('2099-12-31')
  await page.getByLabel('신청 사유').fill('분석 기간 연장')

  const request = page.waitForRequest('**/api/permission-requests')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toMatchObject({
    targets: ['zone1.platform1.commerce.sales.orders', 'zone2.platform1.crm'],
    types: ['read'],
    endDate: '2099-12-31',
  })
  // 신청이 끝나면 채워 둔 내용이 남지 않음
  await expect(page).toHaveURL('/data/permission-request')
  await expect(targets).toHaveCount(0)
})

test('권한 종류가 서로 다르면 비워 두고 직접 고르게 한다', async ({ page }) => {
  await page.goto('/data/granted-permissions')
  await page.getByRole('checkbox', { name: '전체 선택' }).check()
  await page.getByRole('link', { name: '기간 연장 신청' }).click()

  const targets = page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
  await expect(targets).toHaveCount(3)
  const read = page.getByRole('checkbox', { name: '조회' })
  await expect(read).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: '수정' })).not.toBeChecked()
  await expect(page.getByText(/기존 권한이 서로 달라/)).toBeVisible()
  await read.check()
  await expect(page.getByText(/기존 권한이 서로 달라/)).toBeHidden()

  // GNB로 다시 들어오면 빈 양식으로 시작
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '권한 신청', exact: true }).click()
  await expect(page).toHaveURL('/data/permission-request')
  await expect(targets).toHaveCount(0)
})

test('주소에 없는 데이터나 잘못된 권한 종류가 있으면 제외한다', async ({ page }) => {
  await page.goto('/data/permission-request?target=zone2&target=unknown&type=admin&type=write')
  await expect(page.getByRole('combobox', { name: '대상 데이터' })).toContainText('1개 선택됨')
  await expect(page.getByRole('checkbox', { name: '조회' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: '수정' })).toBeChecked()
})
