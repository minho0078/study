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
  const requests = page.getByRole('cell').getByRole('button')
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

test('반려된 신청은 이전 내용을 채워 재신청할 수 있다', async ({ page }) => {
  await page.route('**/api/permission-requests', (route) => route.fulfill({ status: 201 }))
  // 이전 시작일은 지났고 종료일은 남은 날짜
  await page.clock.setFixedTime(new Date(2026, 11, 23, 15))
  await page.goto('/data/my-permissions')
  const reapply = page.getByRole('link', { name: '재신청' })

  // 반려가 아닌 신청에는 버튼이 없음
  for (const name of ['검토 중 1', '승인 2']) {
    await page.getByRole('button', { name }).click()
    await page.getByRole('cell').getByRole('button').first().click()
    await expect(page.getByRole('list', { name: '대상 데이터' })).toHaveCount(1)
    await expect(reapply).toHaveCount(0)
  }

  await page.getByRole('button', { name: '반려 1' }).click()
  await page.getByRole('cell').getByRole('button', { name: 'crm' }).click()
  await reapply.click()
  await expect(page).toHaveURL('/data/permission-request?reapply=P-1002')

  const targets = page.getByRole('list', { name: '선택한 데이터' }).getByRole('listitem')
  const reason = page.getByLabel('신청 사유')
  await expect(targets).toHaveCount(1)
  await expect(targets).toContainText('zone2 / platform1 / crm')
  await expect(page.getByLabel('사용 시작일')).toHaveValue('2026-12-23')
  await expect(page.getByLabel('사용 종료일')).toHaveValue('2027-06-30')
  await expect(reason).toHaveValue('고객 정보 정리')

  // 새로고침해도 채워져 있고, 고쳐서 신청할 수 있음
  await page.reload()
  await expect(reason).toHaveValue('고객 정보 정리')
  await reason.fill('고객 정보 정리 (담당 부서 확인 완료)')
  const request = page.waitForRequest('**/api/permission-requests')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toEqual({
    targets: ['zone2.platform1.crm'],
    startDate: '2026-12-23',
    endDate: '2027-06-30',
    reason: '고객 정보 정리 (담당 부서 확인 완료)',
  })
  await expect(page).toHaveURL('/data/permission-request')
  await expect(targets).toHaveCount(0)
  await expect(reason).toHaveValue('')
})

test('재신청할 때 지난 종료일은 비워 두고, 없는 신청 번호는 알려 준다', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 6, 1, 9))
  await page.goto('/data/permission-request?reapply=P-1002')
  await expect(page.getByLabel('신청 사유')).toHaveValue('고객 정보 정리')
  await expect(page.getByLabel('사용 시작일')).toHaveValue('2027-07-01')
  await expect(page.getByLabel('사용 종료일')).toHaveValue('')

  await page.goto('/data/permission-request?reapply=unknown')
  await expect(page.getByText(/이전 신청 내용을 불러오지 못했습니다/)).toBeVisible()
  await expect(page.getByLabel('신청 사유')).toHaveValue('')
})

test('신청일과 상태로 정렬할 수 있다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const dates = page.getByRole('cell', { name: /^\d{4}-\d{2}-\d{2}$/ })
  const dateHeader = page.getByRole('columnheader', { name: '신청일' })
  const statusHeader = page.getByRole('columnheader', { name: '상태' })
  await expect(dates).toHaveText(['2026-12-22', '2026-12-18', '2026-12-15', '2026-12-10'])

  await dateHeader.getByRole('button').click()
  await expect(dateHeader).toHaveAttribute('aria-sort', 'ascending')
  await expect(dates).toHaveText(['2026-12-10', '2026-12-15', '2026-12-18', '2026-12-22'])
  await dateHeader.getByRole('button').click()
  await expect(dateHeader).toHaveAttribute('aria-sort', 'descending')
  await expect(dates).toHaveText(['2026-12-22', '2026-12-18', '2026-12-15', '2026-12-10'])

  // 검토 중, 승인(최근 신청부터), 반려
  await statusHeader.getByRole('button').click()
  await expect(statusHeader).toHaveAttribute('aria-sort', 'ascending')
  await expect(dateHeader).toHaveAttribute('aria-sort', 'none')
  await expect(dates).toHaveText(['2026-12-22', '2026-12-18', '2026-12-10', '2026-12-15'])
  await statusHeader.getByRole('button').click()
  await expect(dates).toHaveText(['2026-12-15', '2026-12-18', '2026-12-10', '2026-12-22'])

  // 펼친 내용은 그 신청 바로 아래에 있고, 상태별로 골라도 정렬이 유지됨
  await page.getByRole('button', { name: '승인 2' }).click()
  await dateHeader.getByRole('button').click()
  await expect(dates).toHaveText(['2026-12-10', '2026-12-18'])
  await page.getByRole('cell').getByRole('button', { name: 'orders' }).click()
  await dateHeader.getByRole('button').click()
  await expect(dates).toHaveText(['2026-12-18', '2026-12-10'])
  await expect(page.locator('tbody tr').nth(1)).toContainText('P-1003')
})

test('상태 정렬은 전체 탭에서만 할 수 있다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const statusHeader = page.getByRole('columnheader', { name: '상태' })
  const statusSort = statusHeader.getByRole('button')
  await statusSort.click()

  for (const name of ['검토 중 1', '승인 2', '반려 1']) {
    await page.getByRole('button', { name }).click()
    await expect(statusHeader).toBeVisible()
    await expect(statusSort).toHaveCount(0)
    await expect(
      page.getByRole('columnheader', { name: '신청일' }).getByRole('button'),
    ).toBeVisible()
  }

  // 전체로 돌아오면 고른 정렬이 유지됨
  await page.getByRole('button', { name: '전체 4' }).click()
  await expect(statusHeader).toHaveAttribute('aria-sort', 'ascending')
})
