import { test, expect } from '@playwright/test'

test('메인에서 검색하면 검색어와 함께 검색 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('데이터 & 레이크')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')

  await expect(page).toHaveURL(/\/search\?q=/)
  await expect(page.locator('h1')).toHaveText('‘데이터 & 레이크’ 검색 결과')
  await expect(page.getByRole('searchbox')).toHaveCount(1)
  await expect(page.getByRole('searchbox', { name: '검색어' })).toHaveValue('데이터 & 레이크')
})

test('메인에서 검색어 없이 검색하면 전체 데이터가 보이는 검색 화면으로 이동한다', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(page).toHaveURL('/search')
  await expect(page.locator('h1')).toHaveText('전체 데이터')
  await expect(page.getByText('결과 91건')).toBeVisible()

  // 공백만 입력해도 같음
  await page.goto('/')
  await page.getByRole('searchbox', { name: '검색어' }).fill('   ')
  await page.getByRole('searchbox', { name: '검색어' }).press('Enter')
  await expect(page).toHaveURL('/search')
})

test('GNB에서는 빈 검색어로 이동하지 않는다', async ({ page }) => {
  await page.goto('/mypage')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(page).toHaveURL('/mypage')
})

test('GNB 탐색 메뉴로 검색 화면에 가고 로고로 메인에 돌아온다', async ({ page }) => {
  const gnb = page.getByRole('navigation', { name: '주 메뉴' })

  await page.goto('/')
  await gnb.getByRole('button', { name: '탐색' }).click()
  await expect(page.getByRole('link', { name: '메인' })).toHaveCount(0)
  await page.getByRole('link', { name: '오픈메타데이터' }).click()
  await expect(page).toHaveURL(/\/search$/)

  await page.getByRole('link', { name: 'Portal' }).click()
  await expect(page).toHaveURL('/')
})

test('GNB 권한 메뉴에서 권한 신청 화면으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '권한 신청', exact: true }).click()
  await expect(page).toHaveURL('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
})

test('GNB 권한 메뉴에서 권한 신청 현황으로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '권한 신청 현황' }).click()
  await expect(page).toHaveURL('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')

  await expect(page.getByRole('columnheader', { name: '상태' })).toBeVisible()
  for (const status of ['승인', '반려', '검토 중']) {
    await expect(page.getByRole('cell', { name: status, exact: true }).first()).toBeVisible()
  }
})

test('권한 신청 양식은 가운데에 있고 타이틀은 권한 신청 현황과 위치가 같다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/data/permission-request')
  await expect(page.locator('h1')).toHaveText('권한 신청')
  const request = await page.locator('h1').boundingBox()

  // 신청 양식은 화면 가운데에 위치
  const form = (await page.locator('main form').boundingBox())!
  expect(form.x + form.width / 2).toBeCloseTo(1440 / 2, 0)

  await page.goto('/data/my-permissions')
  await expect(page.locator('h1')).toHaveText('권한 신청 현황')
  const status = await page.locator('h1').boundingBox()

  expect({ x: status?.x, y: status?.y }).toEqual({ x: request?.x, y: request?.y })
})

test('GNB 메가메뉴는 Esc를 누르거나 바깥을 누르면 닫힌다', async ({ page }) => {
  await page.goto('/')
  const trigger = page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
  const link = page.getByRole('link', { name: '권한 신청 현황' })

  await trigger.click()
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(link).toBeVisible()
  await page.getByRole('searchbox', { name: '검색어' }).click()
  await expect(link).toBeHidden()
})

test('메인에서는 본문 검색창만 보이고 Ctrl+K로 초점이 간다', async ({ page }) => {
  await page.goto('/')
  const search = page.getByRole('searchbox', { name: '검색어' })
  await expect(search).toBeVisible()
  await expect(page.getByRole('searchbox')).toHaveCount(1)

  await page.keyboard.press('Control+k')
  await expect(search).toBeFocused()
})

test('GNB 검색창에서 Ctrl+K로 검색하고, 뒤로 가면 이전 검색어로 돌아온다', async ({ page }) => {
  await page.goto('/data/my-permissions')
  const search = page.getByRole('banner').getByRole('searchbox', { name: '검색어' })
  for (const keyword of ['orders', 'sales']) {
    await expect(search).toBeVisible()
    await page.keyboard.press('Control+k')
    await expect(search).toBeFocused()
    await page.keyboard.type(keyword)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/search?q=${keyword}`)
    await expect(search).toHaveValue(keyword)
  }

  await page.goBack()
  await expect(search).toHaveValue('orders')
  // 검색 화면을 벗어나면 비움
  await page.goBack()
  await expect(page).toHaveURL('/data/my-permissions')
  await expect(search).toHaveValue('')
})

test('홈을 제외한 모든 화면의 GNB 가운데에 홈과 같은 크기의 검색창이 보인다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const form = page.getByRole('search')
  await expect(form).toHaveCount(1)
  await expect(page.getByRole('banner').getByRole('search')).toHaveCount(0)
  const main = (await form.boundingBox())!

  for (const path of [
    '/search',
    '/data/permission-request',
    '/data/my-permissions',
    '/data/granted-permissions',
    '/mypage',
  ]) {
    await page.goto(path)
    await expect(page.getByRole('banner').getByRole('search')).toBeVisible()
    await expect(form).toHaveCount(1)
    const box = (await form.boundingBox())!
    expect([box.width, box.height]).toEqual([main.width, main.height])
    expect(box.x + box.width / 2).toBeCloseTo(1440 / 2, 0)
  }
})

test('검색 화면의 경로는 탐색 조건과 트리 사이에 있다', async ({ page }) => {
  await page.goto('/search')
  const bar = (await page.getByRole('region', { name: '탐색 조건' }).boundingBox())!
  const breadcrumb = (await page.getByRole('navigation', { name: 'breadcrumb' }).boundingBox())!
  const tree = (await page.getByRole('tree').boundingBox())!
  expect(breadcrumb.y).toBeGreaterThan(bar.y + bar.height)
  expect(breadcrumb.y + breadcrumb.height).toBeLessThan(tree.y)
})

for (const { width, row } of [
  { width: 360, row: '아랫줄' },
  { width: 768, row: '아랫줄' },
  { width: 1024, row: '같은 줄' },
]) {
  test(`너비 ${width}px에서는 GNB 메뉴의 ${row}에 검색창이 보이고 가로로 넘치지 않는다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/search?q=orders')
    const search = page.getByRole('searchbox', { name: '검색어' })
    await expect(search).toHaveValue('orders')
    await expect(page.getByRole('button', { name: '도메인 선택' })).toBeVisible()
    expect((await search.boundingBox())!.width).toBeGreaterThan(150)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)

    const menu = (await page.getByRole('navigation', { name: '주 메뉴' }).boundingBox())!
    const form = (await page.getByRole('search').boundingBox())!
    expect(form.y > menu.y + menu.height).toBe(row === '아랫줄')
    // 메뉴와 겹치지 않음
    expect(form.y > menu.y + menu.height || form.x > menu.x + menu.width).toBe(true)

    await page.keyboard.press('Control+k')
    await expect(search).toBeFocused()
  })
}

const longDomains = [
  '글로벌 영업 마케팅 통합 데이터 분석 플랫폼 운영 도메인 (국내)',
  '글로벌 영업 마케팅 통합 데이터 분석 플랫폼 운영 도메인 (해외)',
  'global_sales_marketing_integrated_data_analytics_platform_domain',
]

for (const { path, width } of [
  { path: '/', width: 1280 },
  { path: '/', width: 360 },
  { path: '/search', width: 1280 },
  { path: '/search', width: 360 },
]) {
  test(`${path} (너비 ${width}px)에서 이름이 긴 도메인을 골라도 검색창 크기와 위치가 그대로다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.route('**/api/domains', (route) =>
      route.fulfill({ json: ['도메인1', ...longDomains] }),
    )
    await page.goto(path)
    const search = page.getByRole('searchbox', { name: '검색어' })
    const trigger = page.getByRole('button', { name: '도메인 선택' })
    await expect(search).toBeVisible()
    // 웹 글꼴이 적용되면 메뉴와 버튼의 너비가 바뀌므로 적용된 뒤에 잼
    await page.evaluate(() => document.fonts.ready)
    const before = [await trigger.boundingBox(), await search.boundingBox()]
    const expectSameSize = async () =>
      expect([await trigger.boundingBox(), await search.boundingBox()]).toEqual(before)

    await trigger.click()
    await page.getByRole('menuitemcheckbox', { name: '도메인1' }).click()
    await expect(trigger).toHaveText('도메인1')
    await expectSameSize()
    await page.getByRole('menuitemcheckbox', { name: '도메인1' }).click()

    const items = page.getByRole('menuitemcheckbox')
    await expect(items).toHaveText(['모든 도메인', '도메인 없음', '도메인1', ...longDomains])
    await items.nth(3).click()
    await items.nth(4).click()
    await expect(trigger).toHaveText(`${longDomains[0]} 외 1개`)
    await expect(trigger).toHaveAttribute('title', `${longDomains[0]}, ${longDomains[1]}`)
    await expectSameSize()

    // 버튼에서는 이름만 줄어들고 개수는 버튼 안에 보임
    const button = (await trigger.boundingBox())!
    const count = (await trigger.getByText('외 1개').boundingBox())!
    expect(count.x + count.width).toBeLessThan(button.x + button.width)

    // 목록에서는 이름이 잘리지 않고, 목록이 화면을 벗어나지 않음
    const menu = page.getByRole('menu')
    expect(await menu.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    const box = (await menu.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
  })
}

test('넓은 화면에서는 짧은 도메인의 이름이 잘리지 않는다', async ({ page }) => {
  await page.goto('/search')
  const trigger = page.getByRole('button', { name: '도메인 선택' })
  await trigger.click()
  await page.getByRole('menuitemcheckbox', { name: '도메인 없음' }).click()
  await page.getByRole('menuitemcheckbox', { name: '도메인1' }).click()
  await expect(trigger).toHaveText('도메인 없음 외 1개')
  await page.evaluate(() => document.fonts.ready)
  const name = trigger.getByText('도메인 없음', { exact: true })
  expect(await name.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
})

test('검색창 왼쪽에서 도메인을 체크박스로 고르면 다른 화면에서도 유지된다', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: '도메인 선택' })
  const item = (name: string) => page.getByRole('menuitemcheckbox', { name })
  const expectChecked = async (...names: string[]) => {
    const checked = page.getByRole('menuitemcheckbox', { checked: true })
    await expect(checked).toHaveText(names)
  }

  await expect(trigger).toHaveText('모든 도메인')
  const search = await page.getByRole('searchbox', { name: '검색어' }).boundingBox()
  const box = await trigger.boundingBox()
  expect(box!.x + box!.width).toBeLessThan(search!.x)

  await trigger.click()
  await expect(page.getByRole('menuitemcheckbox')).toHaveText([
    '모든 도메인',
    '도메인 없음',
    '도메인1',
    '도메인2',
  ])
  await expectChecked('모든 도메인')

  // 골라도 메뉴가 닫히지 않고, 모든 도메인은 해제됨
  await item('도메인1').click()
  await expectChecked('도메인1')
  await expect(trigger).toHaveText('도메인1')
  // 마우스를 올린 상태에서도 체크 표시가 배경과 구분됨
  const mark = item('도메인1').locator('svg path')
  const [stroke, fill] = await mark.evaluate((path) => [
    getComputedStyle(path).stroke,
    getComputedStyle(path.closest('span')!).backgroundColor,
  ])
  expect(stroke).not.toBe(fill)

  await item('도메인 없음').click()
  await expectChecked('도메인 없음', '도메인1')
  await expect(trigger).toHaveText('도메인 없음 외 1개')

  // 모두 고르거나, 모두 해제하거나, 모든 도메인을 누르면 모든 도메인으로 돌아감
  await item('도메인2').click()
  await expectChecked('모든 도메인')
  await item('도메인2').click()
  await expectChecked('도메인2')
  await item('도메인2').click()
  await expectChecked('모든 도메인')
  await item('도메인1').click()
  await item('모든 도메인').click()
  await expectChecked('모든 도메인')
  await expect(trigger).toHaveText('모든 도메인')

  // 검색 화면과 다른 화면의 GNB 검색창에서도 유지됨
  await item('도메인2').click()
  await page.keyboard.press('Escape')
  await page.getByRole('searchbox', { name: '검색어' }).fill('orders')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/search?q=orders')
  await expect(trigger).toHaveText('도메인2')

  await page
    .getByRole('navigation', { name: '주 메뉴' })
    .getByRole('button', { name: '권한' })
    .click()
  await page.getByRole('link', { name: '권한 신청 현황' }).click()
  await expect(page).toHaveURL('/data/my-permissions')
  await expect(trigger).toHaveText('도메인2')
})
