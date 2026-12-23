import { test, expect } from '@playwright/test'

test('검색 결과 트리를 6뎁스까지 펼쳐 선택할 수 있다', async ({ page }) => {
  await page.goto('/search?q=orders')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })

  // 처음에는 최상위 항목만 있고, 펼칠 때마다 하위 항목이 나타남
  await expect(tree.getByRole('treeitem')).toHaveCount(2)
  for (const name of ['zone1', 'platform1', 'commerce', 'sales', 'orders', 'order_id']) {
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

test('검색어 없이 들어오면 전체 트리를 둘러볼 수 있다', async ({ page }) => {
  await page.goto('/search')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })

  await expect(page.locator('h1')).toHaveText('전체 데이터')
  await expect(tree.getByText('zone1', { exact: true })).toBeVisible()
  await expect(tree.getByText('zone2', { exact: true })).toBeVisible()

  // 항목을 선택해도 주소에 빈 검색어가 남지 않음
  await page.getByRole('table').getByRole('link', { name: 'zone1' }).click()
  await expect(page).toHaveURL('/search?node=zone1')
  await expect(page.locator('h2')).toContainText('zone1')
})

test('접어 둔 항목은 다른 항목을 펼쳐도 다시 펼쳐지지 않는다', async ({ page }) => {
  await page.goto('/search?node=zone1.platform1')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })
  const zone1 = tree.getByRole('treeitem', { name: 'zone1' })
  await expect(zone1).toHaveAttribute('aria-expanded', 'true')

  // 방향키는 선택을 바꾸지 않고 접고 펼치기만 함
  await zone1.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(zone1).toHaveAttribute('aria-expanded', 'false')

  await tree.getByRole('treeitem', { name: 'zone2' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(tree.getByRole('treeitem', { name: 'platform1' })).toHaveCount(1)
  await expect(zone1).toHaveAttribute('aria-expanded', 'false')
})
