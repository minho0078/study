import { test, expect } from '@playwright/test'

test('검색 결과 트리를 6뎁스까지 펼쳐 선택할 수 있다', async ({ page }) => {
  await page.goto('/search?q=orders')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })

  // 최상위(zone1)는 처음부터 펼쳐져 있음
  for (const name of ['platform1', 'commerce', 'sales', 'orders', 'order_id']) {
    await tree.getByRole('treeitem', { name, exact: true }).first().click()
  }

  const column = tree.getByRole('treeitem', { name: 'order_id' })
  await expect(column).toHaveAttribute('aria-level', '6')
  await expect(page).toHaveURL(/q=orders&node=zone1\.platform1\.commerce\.sales\.orders\.order_id$/)
  await expect(page.locator('h2')).toContainText('order_id')
  await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toContainText('commerce')
})

test('새로고침하거나 주소로 바로 열어도 선택한 6뎁스 항목이 보인다', async ({ page }) => {
  await page.goto('/search?q=orders&node=zone1.platform1.commerce.sales.orders.status')
  const item = page.getByRole('treeitem', { name: 'status' })
  await expect(item).toBeVisible()
  await expect(item).toHaveAttribute('aria-selected', 'true')
})

test('본문 목록에서 하위 항목으로 이동하면 트리도 함께 펼쳐진다', async ({ page }) => {
  await page.goto('/search?q=orders&node=zone1.platform1.commerce')
  await page.getByRole('cell').getByRole('link', { name: 'sales' }).click()
  await expect(page.getByRole('treeitem', { name: 'sales', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  )
})
