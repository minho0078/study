import { test, expect, type Page } from '@playwright/test'
import { mockPermissionRequest, waitForPermissionRequest } from './permissionRequestApi'

const target = (page: Page) => page.getByRole('combobox', { name: '대상 데이터' })
const treeItem = (page: Page, name: string) =>
  page.getByRole('tree', { name: '데이터 목록' }).getByRole('treeitem', { name, exact: true })
const ORDERS_PATH = '데이터베이스 / mssql / portal-mssql / commerce / sales / orders'

const selected = (page: Page) =>
  page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
const done = (page: Page) => page.getByRole('button', { name: '완료' }).click()

/** 줄이 아니라 체크박스를 눌러 체크하거나 해제 */
const toggleCheck = (page: Page, name: string) =>
  treeItem(page, name).locator('[data-tree-checkbox]').click()

/** 줄을 눌러 트리를 펼쳐 orders 테이블을 체크 (목록은 열린 채로 둠) */
async function selectOrders(page: Page) {
  await target(page).click()
  // 최상위(데이터베이스)는 처음부터 펼쳐져 있음
  for (const name of ['mssql', 'portal-mssql', 'commerce', 'sales']) {
    await treeItem(page, name).first().click()
  }
  await toggleCheck(page, 'orders')
}

// 샘플 권한이 모두 만료된 날짜로 고정해 고를 수 있게 함 (보유한 권한 테스트는 날짜를 따로 정함)
test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(2028, 0, 3, 9)))

test('빈 폼과 잘못된 기간은 신청되지 않고 오류가 보인다', async ({ page }) => {
  let requests = 0
  await mockPermissionRequest(page, 201, () => requests++)
  await page.goto('/data/permission-request')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('대상 데이터를 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('종료일을 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('신청 사유를 입력해 주세요.')).toBeVisible()

  await page.getByLabel('사용 시작일').fill('2099-02-01')
  await page.getByLabel('사용 종료일').fill('2099-01-01')
  await expect(
    page.getByText('종료일은 시작일 7일 뒤부터 365일 뒤까지 선택할 수 있습니다.'),
  ).toBeVisible()
  expect(requests).toBe(0)
})

test('권한 신청 내용을 전송하고 폼을 비운다', async ({ page }) => {
  await mockPermissionRequest(page, 201)
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await toggleCheck(page, 'trino')
  await done(page)
  await page.getByLabel('사용 시작일').fill('2099-01-01')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')

  const request = waitForPermissionRequest(page)
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toEqual({
    targets: ['portal-mssql.commerce.sales.orders', 'database.trino'],
    startDate: '2099-01-01',
    endDate: '2099-01-31',
    reason: '매출 분석',
  })
  await expect(page.getByText('권한을 신청했습니다.')).toBeVisible()
  await expect(target(page)).toContainText('데이터를 선택하세요')
  await expect(selected(page)).toHaveCount(0)
})

test('신청에 실패하면 오류가 보이고 입력이 유지된다', async ({ page }) => {
  await mockPermissionRequest(page, 500)
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await done(page)
  await page.getByLabel('사용 시작일').fill('2099-01-01')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('신청하지 못했습니다.')).toBeVisible()
  await expect(selected(page)).toContainText(ORDERS_PATH)
})

test('여러 데이터를 추가하고, 트리나 목록에서 뺄 수 있다', async ({ page }) => {
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await toggleCheck(page, 'daily_sales')
  await toggleCheck(page, 'trino')
  await expect(target(page)).toContainText('3개 선택됨')

  // 다시 누르면 빠짐
  await toggleCheck(page, 'trino')
  await expect(treeItem(page, 'trino')).toHaveAttribute('aria-selected', 'false')
  await expect(treeItem(page, 'orders')).toHaveAttribute('aria-selected', 'true')
  await done(page)
  await expect(selected(page)).toHaveCount(2)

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
  await expect(treeItem(page, 'trino')).toHaveCount(0)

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
  await treeItem(page, 'trino').click()
  await treeItem(page, 'portal-trino').click()
  for (const name of ['daily_sales', 'crm']) await toggleCheck(page, name)
  await done(page)

  for (const name of ['orders', 'daily_sales', 'crm']) {
    const label = selected(page).getByText(name, { exact: true })
    expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth), name).toBe(true)
  }
})

test('트리의 줄을 누르면 펼치고 접기만 하고, 체크박스를 눌러야 체크된다', async ({ page }) => {
  await page.goto('/data/permission-request')
  await target(page).click()
  const root = treeItem(page, '데이터베이스')
  await expect(root).toHaveAttribute('aria-expanded', 'true')

  await root.click()
  await expect(root).toHaveAttribute('aria-expanded', 'false')
  await root.click()
  await expect(root).toHaveAttribute('aria-expanded', 'true')
  // 하위 항목이 없는 줄도 체크되지 않음
  await treeItem(page, 'trino').click()
  await treeItem(page, 'portal-trino').click()
  await treeItem(page, 'crm').click()
  await expect(target(page)).toContainText('데이터를 선택하세요')

  // 체크박스는 체크만 하고 펼침 상태는 그대로 둠
  const mssql = treeItem(page, 'mssql')
  await toggleCheck(page, 'mssql')
  await expect(mssql).toHaveAttribute('aria-selected', 'true')
  await expect(mssql).toHaveAttribute('aria-expanded', 'false')
  await mssql.click()
  await expect(mssql).toHaveAttribute('aria-expanded', 'true')
  await expect(mssql).toHaveAttribute('aria-selected', 'true')
  await toggleCheck(page, 'trino')
  await expect(target(page)).toContainText('2개 선택됨')
})

test('이미 갖고 있거나 신청 중인 데이터는 상태가 보이고 고를 수 없다', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 15))
  await page.goto('/data/permission-request')
  await target(page).click()
  for (const name of ['mssql', 'portal-mssql', 'commerce', 'sales'])
    await treeItem(page, name).first().click()
  // 고를 수 없는 줄도 눌러서 펼칠 수 있음
  await treeItem(page, 'orders 사용 중').click()

  // 갖고 있는 데이터와 그 하위, 신청 중인 데이터
  for (const name of ['orders 사용 중', 'order_id 사용 중', 'inventory 검토 중']) {
    await toggleCheck(page, name)
    await expect(treeItem(page, name)).toHaveAttribute('aria-selected', 'false')
  }
  await treeItem(page, 'orders 사용 중').press('Enter')
  await expect(target(page)).toContainText('데이터를 선택하세요')

  await treeItem(page, 'trino').click()
  await treeItem(page, 'portal-trino').click()
  await expect(treeItem(page, 'crm 18일 남음')).toBeVisible()

  // 상위 데이터와 만료된 권한은 고를 수 있음
  await toggleCheck(page, 'daily_sales')
  await expect(treeItem(page, 'daily_sales')).toHaveAttribute('aria-selected', 'true')
  await toggleCheck(page, 'sales')
  await expect(treeItem(page, 'sales')).toHaveAttribute('aria-selected', 'true')
})

test('기간 연장으로 채운 데이터는 갖고 있어도 빼고 다시 고를 수 있다', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 15))
  await page.goto('/data/permission-request?target=portal-mssql.commerce.sales.orders')
  await expect(selected(page)).toHaveCount(1)
  await target(page).click()
  const orders = treeItem(page, 'orders 사용 중')
  await toggleCheck(page, 'orders 사용 중')
  await expect(orders).toHaveAttribute('aria-selected', 'false')
  await toggleCheck(page, 'orders 사용 중')
  await expect(orders).toHaveAttribute('aria-selected', 'true')
})

test('상위 데이터를 고르면 하위 데이터는 자동으로 포함된다', async ({ page }) => {
  await mockPermissionRequest(page, 201)
  await page.goto('/data/permission-request')
  await selectOrders(page)
  await toggleCheck(page, 'trino')
  await expect(target(page)).toContainText('2개 선택됨')

  // 먼저 고른 orders는 sales 하나로 합쳐지고, 하위 항목은 따로 고를 수 없음
  await toggleCheck(page, 'sales')
  await expect(target(page)).toContainText('2개 선택됨')
  for (const name of ['orders', 'daily_sales']) {
    const item = treeItem(page, `${name} (선택한 상위 데이터에 포함)`)
    await item.locator('[data-tree-checkbox]').click()
    await item.press('Enter')
    await expect(item).toHaveAttribute('aria-selected', 'false')
    await expect(item.locator('[data-tree-checkbox] svg')).toBeVisible()
  }
  await expect(target(page)).toContainText('2개 선택됨')

  // 상위를 해제하면 하위 항목을 다시 고를 수 있음
  await toggleCheck(page, 'sales')
  await toggleCheck(page, 'daily_sales')
  await expect(treeItem(page, 'daily_sales')).toHaveAttribute('aria-selected', 'true')
  await toggleCheck(page, 'sales')
  await done(page)

  await page.getByLabel('사용 시작일').fill('2099-01-01')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')
  const request = waitForPermissionRequest(page)
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toMatchObject({
    targets: ['database.trino', 'portal-mssql.commerce.sales'],
  })
})

test('주소로 받은 데이터도 상위 데이터 하나로 합친다', async ({ page }) => {
  const sales = 'portal-mssql.commerce.sales'
  await page.goto(`/data/permission-request?target=${sales}.orders&target=${sales}`)
  await expect(selected(page)).toHaveCount(1)
  await expect(selected(page)).toContainText(
    '데이터베이스 / mssql / portal-mssql / commerce / sales',
  )
})

test('종료일은 시작일 7일 뒤부터 365일 뒤까지 고를 수 있다', async ({ page }) => {
  await page.goto('/data/permission-request')
  const start = page.getByLabel('사용 시작일')
  const end = page.getByLabel('사용 종료일')
  await expect(page.getByText('2028-01-10 ~ 2029-01-02 중 선택')).toBeVisible()

  // 시작일을 바꾸면 범위도 바뀜 (2100년은 윤년이 아님)
  await start.fill('2099-03-01')
  await expect(end).toHaveAttribute('min', '2099-03-08')
  await expect(end).toHaveAttribute('max', '2100-03-01')

  await page.getByRole('button', { name: '신청', exact: true }).click()
  const error = page.getByText('종료일은 시작일 7일 뒤부터 365일 뒤까지 선택할 수 있습니다.')
  for (const date of ['2099-03-07', '2100-03-02']) {
    await end.fill(date)
    await expect(error, date).toBeVisible()
  }
  for (const date of ['2099-03-08', '2100-03-01']) {
    await end.fill(date)
    await expect(error, date).toBeHidden()
  }
})
