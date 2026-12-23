import { test, expect } from '@playwright/test'

test('회원이 많으면 페이지로 나눠 볼 수 있다', async ({ page }) => {
  const members = Array.from({ length: 95 }, (_, index) => ({
    id: String(index + 1),
    name: `회원${index + 1}`,
    email: `member${index + 1}@example.com`,
  }))
  await page.route('**/api/members', (route) => route.fulfill({ json: members }))
  await page.goto('/members')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  await expect(page.getByText('총 95건 중 1–10')).toBeVisible()

  await page.getByRole('button', { name: '10페이지', exact: true }).click()
  await expect(rows).toHaveCount(5)
  await expect(rows.last()).toContainText('회원95')

  // 좁은 화면에서 페이지 버튼이 가장 많을 때도 목록 밖으로 넘치지 않음
  await page.setViewportSize({ width: 390, height: 800 })
  await page.getByRole('button', { name: '1페이지', exact: true }).click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: '다음 페이지' }).click()
  const right = (selector: ReturnType<typeof page.locator>) =>
    selector.evaluate((el) => el.getBoundingClientRect().right)
  expect(await right(page.getByRole('button', { name: '다음 페이지' }))).toBeLessThanOrEqual(
    await right(page.locator('table')),
  )
})
