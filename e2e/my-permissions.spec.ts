import { test, expect } from '@playwright/test'

test('신청을 펼쳐 대상 데이터와 신청 사유를 볼 수 있다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const first = page.getByRole('button', { name: 'orders 외 2개' })
  const targets = page.getByRole('list', { name: '대상 데이터' })
  await expect(first).toHaveAttribute('aria-expanded', 'false')
  await expect(targets).toHaveCount(0)

  // 키보드로 펼치기
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await expect(targets.getByRole('listitem')).toHaveCount(3)
  await expect(targets).toContainText('zone1 / platform1 / commerce / sales / daily_sales')
  await expect(page.getByText('연말 매출 분석')).toBeVisible()

  // 줄의 다른 곳을 눌러도 접힘
  await page.getByRole('cell', { name: '2026-12-22', exact: true }).click()
  await expect(first).toHaveAttribute('aria-expanded', 'false')
  await expect(targets).toHaveCount(0)
})

test('상태별로 골라 볼 수 있다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const requests = page.getByRole('table').getByRole('button')
  await expect(requests).toHaveCount(4)

  await page.getByRole('button', { name: '승인 2' }).click()
  await expect(page.getByRole('button', { name: '승인 2' })).toHaveAttribute('aria-pressed', 'true')
  await expect(requests).toHaveCount(2)
  await expect(page.getByRole('cell', { name: '검토 중' })).toHaveCount(0)

  await page.getByRole('button', { name: '전체 4' }).click()
  await expect(requests).toHaveCount(4)
})

test('좁은 화면에서는 숨긴 항목을 펼친 영역에서 볼 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/data/my-permissions')
  const period = page.getByText('2026-12-23 ~ 2027-01-31').filter({ visible: true })
  await expect(page.getByRole('button', { name: 'orders 외 2개' })).toBeVisible()
  await expect(period).toHaveCount(0)
  await page.getByRole('button', { name: 'orders 외 2개' }).click()
  await expect(period).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
