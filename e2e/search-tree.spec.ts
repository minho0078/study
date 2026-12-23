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

test('하위 항목이 많으면 페이지로 나누고, 새로고침과 뒤로 가기에도 유지된다', async ({ page }) => {
  await page.goto('/search?node=zone2.platform1.marketing.campaign')
  const links = page.getByRole('cell').getByRole('link')
  await expect(links).toHaveCount(10)
  await page.getByRole('button', { name: '2페이지' }).click()
  await expect(links).toHaveText(['push_messages', 'email_logs'])
  await expect(page).toHaveURL(/node=zone2\.platform1\.marketing\.campaign&page=2$/)
  await page.reload()
  await expect(links).toHaveText(['push_messages', 'email_logs'])

  // 다른 항목으로 이동하면 페이지가 남지 않고, 뒤로 가면 보던 페이지로 돌아옴
  await links.first().click()
  await expect(page).toHaveURL(/push_messages$/)
  await page.goBack()
  await expect(links).toHaveText(['push_messages', 'email_logs'])

  // 없는 페이지는 마지막 페이지로, 잘못된 값은 첫 페이지로 표시
  await page.goto('/search?node=zone2.platform1.marketing.campaign&page=99')
  await expect(links).toHaveCount(2)
  await page.goto('/search?node=zone2.platform1.marketing.campaign&page=abc')
  await expect(links).toHaveCount(10)
})
