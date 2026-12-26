import { test, expect, type Page } from '@playwright/test'

// 화면 없이 실행하면 스크롤바가 숨겨지므로 실제처럼 자리를 차지하게 함
test.use({
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  viewport: { width: 1280, height: 900 },
})

const area = (page: Page) => page.locator('[data-scroll-area]')
const scrollTop = (page: Page) => area(page).evaluate((el) => el.scrollTop)
const hasScroll = (page: Page) => area(page).evaluate((el) => el.scrollHeight > el.clientHeight)

test('스크롤바가 생기거나 메뉴를 열어도 화면이 옆으로 밀리지 않는다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const row = page.getByRole('cell').getByRole('button').first()
  await expect(row).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const heading = page.getByRole('heading', { level: 1 })
  const before = await heading.boundingBox()
  expect(await hasScroll(page)).toBe(false)
  await row.click()
  await expect.poll(() => hasScroll(page)).toBe(true)
  expect(await heading.boundingBox()).toEqual(before)

  // GNB는 스크롤바와 관계없이 화면 끝까지 이어지고, 스크롤해도 그대로 있음
  const gnb = page.getByRole('banner')
  expect(await gnb.boundingBox()).toMatchObject({ x: 0, y: 0, width: 1280 })
  await page.mouse.move(640, 500)
  await page.mouse.wheel(0, 1000)
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0)
  expect(await gnb.boundingBox()).toMatchObject({ x: 0, y: 0, width: 1280 })

  // 바깥 스크롤을 막는 메뉴를 열 때
  await page.goto('/search')
  const trigger = page.locator('button', { hasText: '서비스 유형' })
  await expect(trigger).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const triggerBefore = await trigger.boundingBox()
  await trigger.click()
  await expect(page.getByRole('menu')).toBeVisible()
  expect(await trigger.boundingBox()).toEqual(triggerBefore)
})

test('다른 화면으로 가면 맨 위부터 보이고, 뒤로 가면 보던 위치로 돌아온다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 })
  await page.goto('/data/my-permissions')
  await expect(page.getByRole('cell').first()).toBeVisible()
  // 글꼴이 늦게 적용되면 줄 높이가 달라져 위치도 조금 바뀜
  await page.evaluate(() => document.fonts.ready)
  await area(page).evaluate((el) => (el.scrollTop = 200))

  await page.getByRole('button', { name: '권한', exact: true }).click()
  const before = await scrollTop(page)
  expect(before).toBeGreaterThan(100)
  await page.getByRole('link', { name: '내 권한 목록' }).click()
  await expect(page.locator('h1')).toHaveText('내 권한 목록')
  await expect.poll(() => scrollTop(page)).toBe(0)

  await page.goBack()
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')
  await expect.poll(() => scrollTop(page)).toBe(before)
})

test('고른 항목이 화면 밖에 있을 때만 열면서 그 항목까지 스크롤한다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  const card = (name: string) => page.getByRole('button', { name: `${name} 상세 정보 보기` })
  const url = '/search?node=portal-trino.marketing.campaign&asset=portal-trino.marketing.campaign.'
  await page.goto(`${url}surveys`)
  await expect(card('surveys')).toBeInViewport({ ratio: 1 })
  expect(await scrollTop(page)).toBeGreaterThan(0)

  // 다른 카드를 고를 때는 움직이지 않음
  const next = page.getByRole('button', { name: '상세 정보 보기', pressed: false })
  const visible = next.nth((await next.count()) - 1)
  await visible.scrollIntoViewIfNeeded()
  const before = await scrollTop(page)
  await visible.click()
  await expect(card('surveys')).toHaveAttribute('aria-pressed', 'false')
  expect(await scrollTop(page)).toBe(before)

  await page.goto(`${url}coupons`)
  await expect(card('coupons')).toBeInViewport({ ratio: 1 })
  expect(await scrollTop(page)).toBe(0)
})

test('화면을 연 직후에도 키보드로 스크롤할 수 있다', async ({ page }) => {
  await page.goto('/search')
  await expect(page.getByRole('list', { name: '탐색 결과' })).toBeVisible()
  await page.keyboard.press('PageDown')
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(300)
  await page.keyboard.press('Home')
  await expect.poll(() => scrollTop(page)).toBe(0)

  // 입력 중일 때는 스크롤하지 않음
  await page.getByRole('searchbox', { name: '검색어' }).press('Space')
  expect(await scrollTop(page)).toBe(0)
})
