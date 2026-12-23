import { test, expect } from '@playwright/test'

const API = '**/api/permission-requests'

test('빈 폼과 잘못된 기간은 신청되지 않고 오류가 보인다', async ({ page }) => {
  let requests = 0
  await page.route(API, (route) => {
    requests++
    return route.fulfill({ status: 201 })
  })
  await page.goto('/data/permission-request')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('대상 데이터를 입력해 주세요.')).toBeVisible()
  await expect(page.getByText('종료일을 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('신청 사유를 입력해 주세요.')).toBeVisible()

  await page.getByLabel('사용 시작일').fill('2099-02-01')
  await page.getByLabel('사용 종료일').fill('2099-01-01')
  await expect(page.getByText('종료일은 시작일과 같거나 이후여야 합니다.')).toBeVisible()
  expect(requests).toBe(0)
})

test('권한 신청 내용을 전송하고 폼을 비운다', async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 201 }))
  await page.goto('/data/permission-request')
  await page.getByLabel('대상 데이터').fill('sales.orders')
  await page.getByRole('radio', { name: '수정' }).check()
  await page.getByLabel('사용 시작일').fill('2099-01-01')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')

  const request = page.waitForRequest(API)
  await page.getByRole('button', { name: '신청', exact: true }).click()
  expect((await request).postDataJSON()).toEqual({
    target: 'sales.orders',
    type: 'write',
    startDate: '2099-01-01',
    endDate: '2099-01-31',
    reason: '매출 분석',
  })
  await expect(page.getByText('권한을 신청했습니다.')).toBeVisible()
  await expect(page.getByLabel('대상 데이터')).toHaveValue('')
})

test('신청에 실패하면 오류가 보이고 입력이 유지된다', async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 500 }))
  await page.goto('/data/permission-request')
  await page.getByLabel('대상 데이터').fill('sales.orders')
  await page.getByLabel('사용 종료일').fill('2099-01-31')
  await page.getByLabel('신청 사유').fill('매출 분석')
  await page.getByRole('button', { name: '신청', exact: true }).click()
  await expect(page.getByText('신청하지 못했습니다.')).toBeVisible()
  await expect(page.getByLabel('대상 데이터')).toHaveValue('sales.orders')
})
