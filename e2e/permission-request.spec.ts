import { test, expect, type Page } from '@playwright/test'

const API = '**/api/permission-requests'

const target = (page: Page) => page.getByRole('combobox', { name: '대상 데이터' })
const treeItem = (page: Page, name: string) =>
  page.getByRole('tree', { name: '데이터 목록' }).getByRole('treeitem', { name, exact: true })
const ORDERS_PATH = 'zone1 / platform1 / commerce / sales / orders'

const selected = (page: Page) =>
  page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
const done = (page: Page) => page.getByRole('button', { name: '완료' }).click()

/** 화살표로 트리를 펼쳐 orders 테이블을 체크 (목록은 열린 채로 둠) */
async function selectOrders(page: Page) {
  await target(page).click()
  // 최상위(zone1)는 처음부터 펼쳐져 있음
  for (const name of ['platform1', 'commerce', 'sales']) {
    await treeItem(page, name).first().locator('[data-tree-arrow]').click()
  }
  await treeItem(page, 'orders').click()
}

test('빈 폼과 잘못된 기간은 신청되지 않고 오류가 보인다', async ({ page }) => {
  let requests = 0
  await page.route(API, (route) => {
    requests++
    return route.fulfill({ status: 201 })
  })
  await page.goto('/data/permission-request')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('대상 데이터를 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('종료일을 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('신청 사유를 입력해 주세요.')).toBeVisible()

  // 권한 종류는 모두 해제하면 오류가 보이고, 하나라도 고르면 사라짐
  const typeError = page.getByText('권한 종류를 하나 이상 선택해 주세요.')
  await expect(typeError).toBeHidden()
  await page.getByRole('checkbox', { name: '조회' }).uncheck()
  await expect(typeError).toBeVisible()
  await page.getByRole('checkbox', { name: '수정' }).check()
  await expect(typeError).toBeHidden()

  await page.getByLabel('사용 시작일').fill('2099-02-01')
  await page.getByLabel('사용 종료일').fill('2099-01-01')
  await expect(page.getByText('종료일은 시작일과 같거나 이후여야 합니다.')).toBeVisible()
  expect(requests).toBe(0)
})

test('권한 신청 내용을 전송하고 폼을 비운다', async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 201 }))
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await treeItem(page, 'zone2').click()
  await done(page)
  await page.getByRole('checkbox', { name: '수정' }).check()
  await page.getByLabel('사용 시작일').fill('2099-01-01')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')

  const request = page.waitForRequest(API)
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toEqual({
    targets: ['zone1.platform1.commerce.sales.orders', 'zone2'],
    types: ['read', 'write'],
    startDate: '2099-01-01',
    endDate: '2099-01-31',
    reason: '매출 분석',
  })
  await expect(page.getByText('권한을 신청했습니다.')).toBeVisible()
  await expect(target(page)).toContainText('데이터를 선택하세요')
  await expect(selected(page)).toHaveCount(0)
})

test('신청에 실패하면 오류가 보이고 입력이 유지된다', async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 500 }))
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await done(page)
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('신청하지 못했습니다.')).toBeVisible()
  await expect(selected(page)).toContainText(ORDERS_PATH)
})

test('여러 데이터를 추가하고, 트리나 목록에서 뺄 수 있다', async ({ page }) => {
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await treeItem(page, 'daily_sales').click()
  await treeItem(page, 'zone2').click()
  await expect(target(page)).toContainText('3개 선택됨')

  // 다시 누르면 빠짐
  await treeItem(page, 'zone2').click()
  await expect(treeItem(page, 'zone2')).toHaveAttribute('aria-selected', 'false')
  await expect(treeItem(page, 'orders')).toHaveAttribute('aria-selected', 'true')
  await done(page)
  await expect(selected(page)).toHaveCount(2)
  await expect(page.getByText('선택한 데이터 2개에 모두 같은 권한을 신청합니다.')).toBeVisible()

  await page.getByRole('button', { name: `${ORDERS_PATH} 빼기` }).click()
  await expect(selected(page)).toHaveCount(1)
  await expect(selected(page)).toContainText('daily_sales')
  await expect(target(page)).toBeFocused()
})

test('이름으로 찾아 키보드만으로 대상 데이터를 고를 수 있다', async ({ page }) => {
  await page.goto('/data/permission-request')
  await target(page).focus()
  await page.keyboard.press('Enter')

  // 열면 검색창에 초점이 있고, 찾은 항목까지 펼쳐짐
  const filter = page.getByRole('textbox', { name: '데이터 이름으로 찾기' })
  await expect(filter).toBeFocused()
  await filter.fill('없는 이름')
  await expect(page.getByText('찾는 데이터가 없습니다.')).toBeVisible()
  await filter.fill('ORDERS')
  await expect(treeItem(page, 'orders')).toBeVisible()
  await expect(treeItem(page, 'zone2')).toHaveCount(0)

  for (const key of ['ArrowDown', 'End', 'Enter']) await page.keyboard.press(key)
  await expect(treeItem(page, 'orders')).toHaveAttribute('aria-selected', 'true')
  // 고르기만 하고 신청은 하지 않음
  await expect(page.getByText('종료일을 선택해 주세요.')).toBeHidden()

  // Esc로 닫으면 선택이 유지되고, 다시 열면 선택한 항목이 보임
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tree')).toBeHidden()
  await expect(target(page)).toBeFocused()
  await expect(selected(page)).toContainText(ORDERS_PATH)
  await page.keyboard.press('Enter')
  await expect(treeItem(page, 'orders')).toHaveAttribute('aria-selected', 'true')
})

test('좁은 화면에서도 선택한 데이터의 이름은 잘리지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 })
  await page.goto('/data/permission-request')
  await selectOrders(page)
  for (const name of ['daily_sales', 'platform2', 'zone2']) await treeItem(page, name).click()
  await done(page)

  for (const name of ['orders', 'daily_sales', 'platform2', 'zone2']) {
    const label = selected(page).getByText(name, { exact: true })
    expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth), name).toBe(true)
  }
})
