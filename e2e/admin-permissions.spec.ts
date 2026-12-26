import { test, expect, type Page } from '@playwright/test'
import { adminPermissionRequests } from '../mock/data/adminPermissionRequests'
import { users } from '../mock/data/user'
import { loginAs } from './roles'

/** 다른 테스트에 영향을 주지 않도록 목업 서버 대신 테스트마다 따로 둔 목록으로 응답 */
async function mockRequests(page: Page) {
  const requests = structuredClone(adminPermissionRequests)
  const calls: { path: string; body: unknown }[] = []
  await page.route('**/api/admin/permission-requests', (route) => route.fulfill({ json: requests }))
  await page.route('**/api/admin/permission-requests/*/*', (route) => {
    const path = new URL(route.request().url()).pathname
    const [id, action] = path.split('/').slice(-2)
    const body = route.request().postDataJSON()
    calls.push({ path, body })
    Object.assign(
      requests.find((request) => request.id === id)!,
      {
        status: action === 'approve' ? 'active' : 'reject',
        processedAt: '2027-01-01',
        processedBy: '김관리',
        rejectReason: body?.reason,
      },
    )
    return route.fulfill({ status: 204 })
  })
  return calls
}

const rows = (page: Page) => page.getByRole('cell').getByRole('button', { expanded: false })
const openMenu = async (page: Page, name: string) => {
  await page.getByRole('button', { name: '권한 관리' }).click()
  await page.getByRole('link', { name }).click()
  await expect(page.locator('h1')).toHaveText(name)
}

test.beforeEach(({ page }) => loginAs(page, 'ADMIN'))

test('신청을 승인하면 요청 목록에서 빠지고 승인 내역에 나온다', async ({ page }) => {
  const calls = await mockRequests(page)
  await page.goto('/')
  await openMenu(page, '권한 요청 목록')
  await expect(rows(page)).toHaveText([/coupons/, /orders\s*외 1개/, /inventory\s*외 2개/, /crm/])

  await page.getByRole('button', { name: 'orders 외 1개' }).click()
  await expect(page.getByRole('list', { name: '대상 데이터' }).getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('월별 매출 지표 자동화')).toBeVisible()
  await expect(page.getByText(/이서연\s*· 매출분석팀\s*· seoyeon@example.com/)).toBeVisible()
  await page.getByRole('button', { name: '승인', exact: true }).click()
  await expect(page.getByText('신청을 승인했습니다.')).toBeVisible()
  await expect(rows(page)).toHaveCount(3)
  expect(calls.map(({ path }) => path)).toEqual(['/api/admin/permission-requests/R-2006/approve'])

  await openMenu(page, '권한 승인 내역')
  const first = page.locator('tbody tr').first()
  await expect(first).toContainText(/orders\s*외 1개\s*이서연.*2027-01-01\s*승인/)
})

test('반려하려면 사유를 입력해야 하고, 사유는 승인 내역에 나온다', async ({ page }) => {
  const calls = await mockRequests(page)
  await page.goto('/admin/permission-requests')
  await page.getByRole('button', { name: 'coupons' }).click()
  await page.getByRole('button', { name: '반려', exact: true }).click()
  const reason = page.getByLabel('반려 사유')
  await expect(reason).toBeFocused()

  await reason.fill('   ')
  await page.getByRole('button', { name: '반려하기' }).click()
  await expect(page.getByText('반려 사유를 입력해 주세요.')).toBeVisible()
  expect(calls).toHaveLength(0)

  // 취소하면 처리하지 않음
  await page.getByRole('button', { name: '취소' }).click()
  await expect(reason).toHaveCount(0)
  await page.getByRole('button', { name: '반려', exact: true }).click()
  await reason.fill(' 기간이 너무 깁니다. ')
  await page.getByRole('button', { name: '반려하기' }).click()
  await expect(page.getByText('신청을 반려했습니다.')).toBeVisible()
  await expect(rows(page)).toHaveCount(3)
  expect(calls).toEqual([
    {
      path: '/api/admin/permission-requests/R-2007/reject',
      body: { reason: '기간이 너무 깁니다.' },
    },
  ])

  await openMenu(page, '권한 승인 내역')
  await page.getByRole('button', { name: 'coupons' }).first().click()
  await expect(page.locator('tbody tr').nth(1)).toContainText(
    /처리자\s*김관리\s*반려 사유\s*기간이 너무 깁니다\./,
  )
})

test('처리하지 못하면 이유를 알리고 신청은 목록에 남는다', async ({ page }) => {
  await mockRequests(page)
  await page.route('**/api/admin/permission-requests/*/approve', (route) =>
    route.fulfill({ status: 409, json: { message: '이미 처리된 신청입니다.' } }),
  )
  await page.goto('/admin/permission-requests')
  await page.getByRole('button', { name: 'coupons' }).click()
  await page.getByRole('button', { name: '승인', exact: true }).click()
  await expect(page.getByRole('main').getByRole('alert')).toContainText('이미 처리된 신청입니다.')
  await expect(page.getByRole('button', { name: '승인', exact: true })).toBeEnabled()
})

test('승인 내역은 상태별로 골라 보고 처리일로 정렬할 수 있다', async ({ page }) => {
  await mockRequests(page)
  await page.goto('/admin/permission-history')
  const pagination = page.getByRole('navigation', { name: '페이지 이동' })
  await expect(rows(page)).toHaveCount(10)
  await pagination.getByRole('button', { name: '2페이지' }).click()
  await expect(rows(page)).toHaveCount(3)

  await page.getByRole('button', { name: '반려 4' }).click()
  await expect(rows(page)).toHaveCount(4)
  await expect(page.getByRole('cell', { name: '승인', exact: true })).toHaveCount(0)

  const header = page.getByRole('columnheader', { name: '처리일' })
  await header.getByRole('button').click()
  await expect(header).toHaveAttribute('aria-sort', 'ascending')
  await expect(page.getByRole('cell', { name: /^\d{4}-\d{2}-\d{2}$/ })).toHaveText([
    '2026-10-30',
    '2026-11-20',
    '2026-12-14',
    '2026-12-15',
  ])
})

test('요청 목록을 검색하고, 검색한 채로 처리할 수 있다', async ({ page }) => {
  await mockRequests(page)
  await page.goto('/admin/permission-requests')
  const search = page.getByRole('searchbox', { name: '신청 검색' })
  await expect(page.getByText('4건', { exact: true })).toBeVisible()

  await search.fill('마케팅팀')
  await expect(rows(page)).toHaveText([/coupons/])
  await expect(page.getByText('1건', { exact: true })).toBeVisible()
  await search.fill('없는 신청')
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible()

  await search.fill('이서연')
  await rows(page).first().click()
  await page.getByRole('button', { name: '승인', exact: true }).click()
  await expect(page.getByText('신청을 승인했습니다.')).toBeVisible()
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible()
  await search.clear()
  await expect(rows(page)).toHaveCount(3)
})

test('한글을 조합하는 중에도 바로 검색된다', async ({ page }) => {
  await mockRequests(page)
  await page.goto('/admin/permission-requests')
  await expect(rows(page)).toHaveCount(4)
  await page.getByRole('searchbox', { name: '신청 검색' }).focus()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.imeSetComposition', { text: '박', selectionStart: 1, selectionEnd: 1 })
  await expect(rows(page)).toHaveText([/coupons/])
})

test('승인 내역의 검색은 상태별 개수에도 적용되고 첫 페이지로 돌아간다', async ({ page }) => {
  await mockRequests(page)
  await page.goto('/admin/permission-history')
  await expect(rows(page)).toHaveCount(10)
  await page.getByRole('button', { name: '2페이지' }).click()
  await expect(rows(page)).toHaveCount(3)

  const search = page.getByRole('searchbox', { name: '신청 검색' })
  await search.fill('crm')
  for (const name of ['전체 2', '승인 1', '반려 1']) {
    await expect(page.getByRole('button', { name })).toBeVisible()
  }
  await expect(rows(page)).toHaveCount(2)
  await page.getByRole('button', { name: '반려 1' }).click()
  await expect(rows(page)).toHaveCount(1)

  await page.getByRole('button', { name: '전체 2' }).click()
  await search.clear()
  await expect(rows(page)).toHaveCount(10)
  await expect(page.getByRole('button', { name: '1페이지' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('대상 데이터를 누르면 그 위치의 탐색 화면이 새 창으로 열린다', async ({ page, context }) => {
  // 새 창에도 적용되도록 context에 지정
  await context.route('**/api/auth/me', (route) => route.fulfill({ json: users.ADMIN }))
  await mockRequests(page)
  const coupons = '데이터베이스 / trino / portal-trino / marketing / campaign / coupons'
  for (const { path, row, target, query, location, selected } of [
    {
      path: '/admin/permission-requests',
      row: 'coupons',
      target: coupons,
      query: 'portal-trino.marketing.campaign&asset=portal-trino.marketing.campaign.coupons',
      location: 'campaign',
      selected: 'coupons',
    },
    {
      // 결과 목록의 아래쪽에 있어 스크롤해야 보이는 테이블
      path: '/admin/permission-requests',
      row: 'inventory 외 2개',
      target: 'campaign / surveys',
      query: 'portal-trino.marketing.campaign&asset=portal-trino.marketing.campaign.surveys',
      location: 'campaign',
      selected: 'surveys',
    },
    {
      // 결과 목록의 2페이지에 있는 테이블
      path: '/admin/permission-requests',
      row: 'inventory 외 2개',
      target: 'campaign / push_messages',
      query: 'portal-trino.marketing.campaign&asset=portal-trino.marketing.campaign.push_messages',
      location: 'campaign',
      selected: 'push_messages',
    },
    {
      path: '/admin/permission-history',
      row: 'mssql',
      target: '데이터베이스 / mssql',
      query: 'database.mssql',
      location: 'mssql',
      selected: 'orders',
    },
  ]) {
    await page.goto(path)
    await page.getByRole('cell').getByRole('button', { name: row }).first().click()
    const opened = context.waitForEvent('page')
    await page.getByRole('link', { name: target }).click()
    const explore = await opened
    await expect(explore).toHaveURL(`/search?node=${query}`)
    await expect(explore.getByRole('navigation', { name: 'breadcrumb' })).toContainText(location)
    await expect(explore.getByRole('tree', { name: '에스테이트 탐색 트리' })).toBeVisible()
    const card = explore.getByRole('button', { name: `${selected} 상세 정보 보기` })
    await expect(card).toHaveAttribute('aria-pressed', 'true')
    await expect(card).toBeInViewport({ ratio: 1 })
    await expect(
      explore.getByRole('complementary', { name: '상세 정보' }).getByRole('heading', { level: 3 }),
    ).toHaveText(selected)
    await explore.close()

    // 원래 화면은 펼친 상태 그대로
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('list', { name: '대상 데이터' })).toBeVisible()
  }
})

test('좁은 화면에서도 옆으로 넘치지 않고 신청을 처리할 수 있다', async ({ page }) => {
  await mockRequests(page)
  await page.setViewportSize({ width: 360, height: 800 })
  for (const path of ['/admin/permission-requests', '/admin/permission-history']) {
    await page.goto(path)
    await rows(page).first().click()
    await expect(page.getByRole('list', { name: '대상 데이터' })).toBeVisible()
    expect(await page.locator('[data-scroll-area]').evaluate((el) => el.scrollWidth)).toBe(360)
    expect(
      await page.locator('table').evaluate((el) => {
        const box = el.parentElement!
        return box.scrollWidth - box.clientWidth
      }),
    ).toBe(0)
  }
})
