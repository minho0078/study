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
  const all = page.getByRole('checkbox', { name: '이 페이지 전체 선택' })
  const orders = page.getByRole('checkbox', { name: /orders 선택$/ })
  const crm = page.getByRole('checkbox', { name: /crm 선택$/ })

  await orders.check()
  await expect(page.getByText('1개 선택됨')).toBeVisible()
  await expect(all).not.toBeChecked()
  await expect(all).toHaveJSProperty('indeterminate', true)

  // 일부만 선택된 상태에서 누르면 현재 페이지를 모두 선택
  await all.click()
  await expect(page.getByText('10개 선택됨')).toBeVisible()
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

  // 데이터가 채워져 있어 기간과 사유만 입력
  await expect(page.locator('h1')).toHaveText('권한 신청')
  const targets = page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
  await expect(targets).toHaveCount(2)
  await page.getByLabel('사용 시작일').fill('2099-12-01')
  await page.getByLabel('사용 종료일').fill('2099-12-31')
  await page.getByLabel('신청 사유').fill('분석 기간 연장')

  const request = page.waitForRequest('**/api/permission-requests')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toMatchObject({
    targets: ['zone1.platform1.commerce.sales.orders', 'zone2.platform1.crm'],
    endDate: '2099-12-31',
  })
  // 신청이 끝나면 채워 둔 내용이 남지 않음
  await expect(page).toHaveURL('/data/permission-request')
  await expect(targets).toHaveCount(0)
})

test('기간 연장으로 채운 양식은 GNB로 다시 들어오면 비워진다', async ({ page }) => {
  await page.goto('/data/granted-permissions')
  await page.getByRole('checkbox', { name: '이 페이지 전체 선택' }).check()
  await page.getByRole('link', { name: '기간 연장 신청' }).click()
  const targets = page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
  await expect(targets).toHaveCount(10)

  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '권한 신청', exact: true }).click()
  await expect(page).toHaveURL('/data/permission-request')
  await expect(targets).toHaveCount(0)
})

test('주소로 받은 데이터 중 없는 데이터는 제외한다', async ({ page }) => {
  await page.goto('/data/permission-request?target=zone2&target=unknown')
  await expect(page.getByRole('combobox', { name: '대상 데이터' })).toContainText('1개 선택됨')
})

test('상태로 정렬할 수 있고, 정렬해도 선택이 유지된다', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 15))
  await page.goto('/data/granted-permissions')
  const rows = page.locator('tbody tr')
  const header = page.getByRole('columnheader', { name: '상태' })
  const sort = header.getByRole('button', { name: '상태' })
  await expect(header).toHaveAttribute('aria-sort', 'none')
  await page.getByRole('checkbox', { name: /daily_sales 선택$/ }).check()

  await sort.click()
  await expect(header).toHaveAttribute('aria-sort', 'ascending')
  await expect(rows).toContainText([
    /clicks.*만료/,
    /referrals.*만료/,
    /daily_sales.*만료/,
    /segments.*8일 남음/,
    /crm.*18일 남음/,
    /events.*28일 남음/,
    /campaigns.*사용 중/,
    /orders.*사용 중/,
    /signups.*사용 중/,
    /impressions.*사용 중/,
  ])
  await expect(rows.nth(2).getByRole('checkbox')).toBeChecked()

  await sort.click()
  await expect(header).toHaveAttribute('aria-sort', 'descending')
  await expect(rows.first()).toContainText(/coupons.*사용 중/)
  await page.getByRole('button', { name: '2페이지' }).click()
  await expect(rows).toContainText([/referrals.*만료/, /clicks.*만료/])
  // 정렬을 바꾸면 첫 페이지부터 다시 보여 줌
  await sort.click()
  await expect(rows.first()).toContainText('clicks')
  await expect(rows.nth(2).getByRole('checkbox')).toBeChecked()
  await expect(page.getByText('1개 선택됨')).toBeVisible()
})

test('사용 예정인 권한은 마지막에, 종료일 순으로 정렬된다', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 1, 15))
  await page.goto('/data/granted-permissions')
  await page.getByRole('columnheader', { name: '상태' }).getByRole('button').click()
  await page.getByRole('button', { name: '2페이지' }).click()
  // 사용 예정 2건은 종료일이 빠른 순
  await expect(page.locator('tbody tr')).toContainText([/crm.*사용 예정/, /orders.*사용 예정/])
})

test('페이지를 옮겨도 선택이 유지되고, 전체 선택은 현재 페이지에만 적용된다', async ({ page }) => {
  await page.goto('/data/granted-permissions')
  const rows = page.locator('tbody tr')
  const all = page.getByRole('checkbox', { name: '이 페이지 전체 선택' })
  await expect(rows).toHaveCount(10)
  await expect(page.getByText('총 12건 중 1–10')).toBeVisible()
  await page.getByRole('checkbox', { name: /orders 선택$/ }).check()

  await page.getByRole('button', { name: '다음 페이지' }).click()
  await expect(rows).toHaveCount(2)
  await expect(page.getByText('총 12건 중 11–12')).toBeVisible()
  await expect(page.getByRole('button', { name: '다음 페이지' })).toBeDisabled()
  await expect(all).not.toBeChecked()
  await expect(all).toHaveJSProperty('indeterminate', false)
  await all.check()
  await expect(page.getByText('3개 선택됨')).toBeVisible()
  await all.uncheck()
  await expect(page.getByText('1개 선택됨')).toBeVisible()
  await all.check()

  await page.getByRole('button', { name: '이전 페이지' }).click()
  await expect(page.getByRole('checkbox', { name: /orders 선택$/ })).toBeChecked()
  await page.getByRole('link', { name: '기간 연장 신청' }).click()
  await expect(page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')).toHaveCount(
    3,
  )
})
