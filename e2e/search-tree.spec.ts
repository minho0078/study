import { test, expect } from '@playwright/test'

test('트리에서 고른 위치와 유형이 쿼리에 추가되고 하나씩 지울 수 있다', async ({ page }) => {
  await page.goto('/search?q=sales')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })

  // 최상위(데이터베이스)는 처음부터 펼쳐져 있음
  for (const name of ['mssql 5', 'portal-mssql 5', 'commerce 5', 'sales 5', '테이블들 2']) {
    await tree.getByRole('treeitem', { name, exact: true }).first().click()
  }

  const group = tree.getByRole('treeitem', { name: '테이블들 2' })
  await expect(group).toHaveAttribute('aria-level', '6')
  await expect(group).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(/q=sales&node=portal-mssql\.commerce\.sales&type=Table$/)
  await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toContainText('commerce')
  await expect(page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')).toHaveText([
    'orders',
    'daily_sales',
  ])

  const conditions = page.getByRole('list', { name: '쿼리' }).getByRole('listitem')
  await expect(conditions).toHaveText([
    /분류\s*데이터베이스/,
    /서비스 유형\s*mssql/,
    /서비스\s*portal-mssql/,
    /데이터베이스\s*commerce/,
    /스키마\s*sales/,
    /유형\s*테이블/,
  ])

  // 상위 위치를 지우면 그 아래 위치도 함께 지워지고 유형은 남음
  await page.getByRole('button', { name: '데이터베이스 commerce 지우기' }).click()
  await expect(page).toHaveURL(/q=sales&node=portal-mssql&type=Table$/)
  await expect(conditions).toHaveCount(4)

  // 검색어는 조건이 아니므로 남음
  await page.getByRole('button', { name: '모두 지우기' }).click()
  await expect(page).toHaveURL('/search?q=sales')
  await expect(conditions).toHaveCount(0)

  // 조건이 없어도 쿼리 영역은 남음
  const queryBar = page.getByRole('region', { name: '탐색 조건' })
  await expect(queryBar.getByText('쿼리', { exact: true })).toBeVisible()
  await expect(queryBar.getByText('선택한 조건이 없습니다.')).toBeVisible()
  await expect(queryBar.getByRole('button', { name: '모두 지우기' })).toHaveCount(0)
})

test('데이터 자산들에서 고른 유형이 쿼리에 추가되고 위치를 바꿔도 유지된다', async ({ page }) => {
  await page.goto('/search')
  await page.getByRole('button', { name: '데이터 자산들' }).click()
  await page.getByRole('menuitemcheckbox', { name: '스키마' }).click()
  await page.getByRole('menuitemcheckbox', { name: '테이블' }).click()
  await page.keyboard.press('Escape')

  await expect(page.getByRole('button', { name: '데이터 자산들: (2)' })).toBeVisible()
  await expect(page).toHaveURL('/search?type=Schema,Table')
  await expect(page.getByText('결과 46건')).toBeVisible()

  await page.getByRole('treeitem', { name: 'mssql 37', exact: true }).click()
  await expect(page).toHaveURL('/search?node=database.mssql&type=Schema,Table')
  await page.getByRole('treeitem', { name: 'portal-mssql 5', exact: true }).click()
  await expect(page).toHaveURL('/search?node=portal-mssql&type=Schema,Table')
  await expect(page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')).toHaveText([
    'sales',
    'orders',
    'daily_sales',
  ])

  await page.getByRole('button', { name: '유형 스키마 지우기' }).click()
  await expect(page).toHaveURL('/search?node=portal-mssql&type=Table')
})

test('주소로 열을 바로 열면 그 열이 들어 있는 묶음이 선택되어 보인다', async ({ page }) => {
  await page.goto('/search?q=orders&node=portal-mssql.commerce.sales.orders.status')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText('status')
  const item = page.getByRole('treeitem', { name: '열들' })
  await expect(item).toBeVisible()
  await expect(item).toHaveAttribute('aria-selected', 'true')
})

test('결과의 이름을 눌러도 이동하지 않고 상세 정보만 바뀐다', async ({ page }) => {
  await page.goto('/search?node=portal-mssql.commerce.sales')
  const results = page.getByRole('list', { name: '탐색 결과' })
  const names = results.getByRole('heading')
  const expected = ['orders', 'order_id', 'status', 'daily_sales', 'sale_date']
  await expect(names).toHaveText(expected)
  await expect(results.getByRole('link')).toHaveCount(0)

  const name = names.filter({ hasText: 'daily_sales' })
  await name.scrollIntoViewIfNeeded()
  const box = (await name.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  const detail = page.getByRole('complementary', { name: '상세 정보' })
  await expect(detail.getByRole('heading', { level: 3 })).toHaveText('daily_sales')
  await expect(page).toHaveURL(/node=portal-mssql\.commerce\.sales&asset=/)
  await expect(names).toHaveText(expected)
})

test('상세 정보의 하위 항목으로 이동하면 트리도 함께 펼쳐진다', async ({ page }) => {
  // 테이블의 열 이름은 링크가 아님
  await page.goto('/search?node=portal-mssql.commerce.sales')
  const detail = page.getByRole('complementary', { name: '상세 정보' })
  await expect(detail.getByRole('listitem').filter({ hasText: 'status' })).toBeVisible()
  await expect(detail.getByRole('link')).toHaveCount(0)

  await page.goto('/search?node=portal-mssql.commerce&type=Schema')
  await detail.getByRole('link', { name: 'orders' }).click()
  await expect(page).toHaveURL(/node=portal-mssql\.commerce\.sales\.orders$/)
  await expect(page.getByRole('treeitem', { name: '테이블들' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
})

test('검색어가 이름이나 설명에 있는 데이터만 결과와 트리에 나온다', async ({ page }) => {
  await page.goto('/search')
  const search = page.getByRole('searchbox', { name: '검색어' })
  const names = page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')

  // 대소문자를 구분하지 않고, 찾은 테이블은 열까지 표시
  await search.fill('ORDERS')
  await search.press('Enter')
  await expect(names).toHaveText(['orders', 'order_id', 'status'])
  await expect(page.getByRole('treeitem', { name: '데이터베이스 3', exact: true })).toBeVisible()

  // 설명으로 찾고, 띄어 쓴 단어는 모두 있어야 함
  await search.fill('일별 매출')
  await search.press('Enter')
  await expect(names).toHaveText([
    'daily_sales',
    'sale_date',
    'daily_revenue',
    'revenue_date',
    'revenue_amount',
    'refund_amount',
  ])

  // 검색 결과 안에서 조건으로 더 좁힘
  await page.getByRole('button', { name: '인증', exact: true }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Silver' }).click()
  await page.keyboard.press('Escape')
  await expect(names).toHaveText(['daily_sales', 'sale_date'])

  await search.fill('없는 데이터')
  await search.press('Enter')
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible()
})

test('검색어 없이 들어오면 전체 트리를 둘러볼 수 있다', async ({ page }) => {
  await page.goto('/search')
  const tree = page.getByRole('tree', { name: '에스테이트 탐색 트리' })

  await expect(page.locator('h1')).toHaveText('전체 데이터')
  await expect(tree.getByText('mssql', { exact: true })).toBeVisible()
  await expect(tree.getByText('trino', { exact: true })).toBeVisible()

  // 항목을 선택해도 주소에 빈 검색어가 남지 않음
  await tree.getByRole('treeitem', { name: '데이터베이스 91', exact: true }).click()
  await expect(page).toHaveURL('/search?node=database')
  await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toContainText('데이터베이스')
})

test('선택한 위치 아래의 테이블과 열이 모두 목록에 표시된다', async ({ page }) => {
  await page.goto('/search?node=portal-mssql')
  const list = page.getByRole('list', { name: '탐색 결과' })
  const names = list.getByRole('heading')

  // 테이블 바로 뒤에 그 테이블의 열이 이어짐
  await expect(names).toHaveText(['orders', 'order_id', 'status', 'daily_sales', 'sale_date'])
  await expect(page.getByText('결과 5건')).toBeVisible()
  await expect(list.getByRole('listitem').nth(1)).toHaveText(
    /^\s*열\s*order_id\s*주문 번호\s*portal-mssql\s*commerce\s*sales\s*orders\s*도메인/,
  )

  // 테이블을 고르면 그 테이블의 열만 표시
  await page.goto('/search?node=portal-mssql.commerce.sales.orders')
  await expect(names).toHaveText(['order_id', 'status'])

  await page.goto('/search?node=portal-mssql.inventory')
  await expect(page.getByText('하위 테이블과 열이 없습니다.')).toBeVisible()
})

test('결과 항목에 도메인, 소유자, 사용량이 표시된다', async ({ page }) => {
  const item = (name: string) =>
    page
      .getByRole('list', { name: '탐색 결과' })
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name, exact: true }) })

  await page.goto('/search?node=portal-mssql.commerce.sales')
  await expect(item('orders')).toContainText(
    /도메인\s*도메인1\s*소유자\s*주문팀\s*사용량\s*95번째 백분위수/,
  )
  // 열은 테이블의 도메인과 소유자를 따름
  await expect(item('sale_date')).toContainText(
    /도메인\s*도메인1\s*소유자\s*매출분석팀\s*사용량\s*68번째 백분위수/,
  )

  // 지정하지 않은 정보는 없음으로, 0번째는 그대로 표시
  await page.goto('/search?node=portal-trino.marketing.campaign&page=2')
  await expect(item('email_logs')).toContainText(
    /도메인\s*없음\s*소유자\s*없음\s*사용량\s*0번째 백분위수/,
  )

  // 값이 없는 데이터베이스
  await page.goto('/search?node=portal-mssql&type=Database')
  await expect(item('inventory')).toContainText(/사용량\s*없음/)
})

test('GNB에서 고른 도메인의 데이터만 결과와 트리 개수에 나온다', async ({ page }) => {
  await page.goto('/search?node=portal-trino&page=2')
  const names = page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')
  const service = page.getByRole('treeitem', { name: 'portal-trino' })
  await expect(page.getByText('결과 12건')).toBeVisible()
  await expect(names).toHaveCount(2)

  // 고르는 즉시 적용되고 1페이지로 돌아감
  await page.getByRole('button', { name: '도메인 선택' }).click()
  await page.getByRole('menuitemcheckbox', { name: '도메인2' }).click()
  await expect(names).toHaveText(['campaigns', 'coupons', 'events'])
  await expect(page).toHaveURL('/search?node=portal-trino')
  await expect(service).toHaveText(/3$/)

  // 여러 개를 고르면 합쳐서 표시
  await page.getByRole('menuitemcheckbox', { name: '도메인 없음' }).click()
  await expect(page.getByText('결과 12건')).toBeVisible()
  await page.getByRole('menuitemcheckbox', { name: '도메인 없음' }).click()
  await page.keyboard.press('Escape')

  // 그 도메인의 데이터가 없는 위치
  await page.getByRole('treeitem', { name: 'mssql 19', exact: true }).click()
  await page.getByRole('treeitem', { name: 'portal-mssql 0', exact: true }).click()
  await expect(page.getByText('조건에 맞는 데이터가 없습니다.')).toBeVisible()
  await expect(page.getByRole('complementary', { name: '상세 정보' })).toHaveCount(0)

  await page.getByRole('button', { name: '도메인 선택' }).click()
  await page.getByRole('menuitemcheckbox', { name: '모든 도메인' }).click()
  await expect(page.getByText('결과 5건')).toBeVisible()
})

test('소유자들·인증 등에서 고른 조건이 쿼리에 추가되고 결과와 트리에 적용된다', async ({
  page,
}) => {
  await page.goto('/search')
  const bar = page.getByRole('region', { name: '탐색 조건' })
  const names = page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')
  const conditions = page.getByRole('list', { name: '쿼리' }).getByRole('listitem')
  const options = page.getByRole('menuitemcheckbox')
  await expect(bar.getByRole('button')).toHaveText([
    '데이터 자산들',
    '데이터 제품들',
    '소유자들',
    '태그',
    '계층',
    '인증',
    '서비스',
    '서비스 유형',
  ])

  await bar.getByRole('button', { name: '소유자들' }).click()
  await page.getByRole('menuitemcheckbox', { name: '마케팅팀' }).click()
  await page.keyboard.press('Escape')
  await expect(bar.getByRole('button', { name: '소유자들: (1)' })).toBeVisible()
  await expect(names).toHaveText(['campaigns', 'coupons'])
  await expect(page.getByRole('treeitem', { name: '데이터베이스 2', exact: true })).toBeVisible()

  // 메뉴의 개수에는 다른 조건이 반영됨
  await bar.getByRole('button', { name: '인증' }).click()
  await expect(options).toHaveText([/Bronze\s*1/, /Gold\s*0/, /Silver\s*1/])
  await options.filter({ hasText: 'Silver' }).click()
  await page.keyboard.press('Escape')
  await expect(names).toHaveText(['campaigns'])
  await expect(conditions).toHaveText([/소유자\s*마케팅팀/, /인증\s*Silver/])

  // 조건을 바꿔도 펼쳐 둔 트리가 접히지 않음
  await page.getByRole('treeitem', { name: 'trino 1', exact: true }).click()
  await expect(page.getByRole('treeitem', { name: 'portal-trino 1', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '인증 Silver 지우기' }).click()
  await expect(page.getByRole('treeitem', { name: 'portal-trino 2', exact: true })).toBeVisible()
  await page.goBack()

  // 새로고침하거나 트리에서 위치를 바꿔도 유지됨
  await page.reload()
  await expect(names).toHaveText(['campaigns'])
  await page.getByRole('treeitem', { name: 'mssql 0', exact: true }).click()
  await expect(page.getByText('조건에 맞는 데이터가 없습니다.')).toBeVisible()
  await expect(conditions).toHaveCount(4)

  await page.getByRole('button', { name: '소유자 마케팅팀 지우기' }).click()
  await expect(names).toHaveText([
    'daily_sales',
    'sale_date',
    'monthly_closing',
    'closing_month',
    'closed_by',
    'is_closed',
  ])
  await page.getByRole('button', { name: '모두 지우기' }).click()
  await expect(page).toHaveURL('/search')
  await expect(page.getByText('결과 91건')).toBeVisible()
})

for (const [menu, option, count] of [
  ['데이터 제품들', '캠페인 성과', 3],
  ['태그', '개인정보', 20],
  ['계층', 'Tier2', 23],
  ['서비스', 'portal-trino', 12],
  ['서비스 유형', 'mssql', 37],
] as const) {
  test(`${menu}에서 고른 값의 데이터만 표시된다`, async ({ page }) => {
    await page.goto('/search')
    await page
      .getByRole('region', { name: '탐색 조건' })
      .getByRole('button', { name: menu, exact: true })
      .click()
    const item = page.getByRole('menuitemcheckbox', { name: option })
    await expect(item).toContainText(String(count))
    await item.click()
    await expect(page.getByText(`결과 ${count}건`)).toBeVisible()
  })
}

test('결과를 제목 줄로 정렬하고, 이동해도 정렬이 유지된다', async ({ page }) => {
  await page.goto('/search?page=2')
  const names = page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')
  const header = page.getByRole('group', { name: '정렬' })
  // 누른 뒤의 정렬 상태까지 확인
  const sortBy = async (label: string, state: string) => {
    await header.getByRole('button', { name: label }).click()
    await expect(
      header.getByRole('button', { name: `${label} 정렬${state}`, exact: true }),
    ).toBeVisible()
  }
  await expect(header.getByRole('button')).toHaveText([
    '이름',
    '그룹',
    '도메인',
    '소유자',
    '사용량',
  ])

  // 전체 결과를 정렬하고 1페이지부터 표시
  await sortBy('사용량', ', 내림차순')
  await expect(page).toHaveURL('/search?sort=usage-desc')
  await expect(names).toHaveCount(10)
  await expect(names.first()).toHaveText('daily_revenue')
  await expect(names.nth(2)).toHaveText('daily_active_users')
  await sortBy('사용량', ', 오름차순')
  await expect(names.first()).toHaveText('email_logs')

  // 새로고침하거나 위치를 바꿔도 유지됨
  await sortBy('이름', ', 오름차순')
  await page.reload()
  await page.getByRole('treeitem', { name: 'mssql 37', exact: true }).click()
  await page.getByRole('treeitem', { name: 'portal-mssql 5', exact: true }).click()
  await expect(names).toHaveText(['daily_sales', 'order_id', 'orders', 'sale_date', 'status'])
  await page.getByRole('button', { name: '모두 지우기' }).click()
  await expect(page).toHaveURL('/search?sort=name-asc')

  // 세 번째로 누르면 기본 순서로 돌아감
  await sortBy('이름', ', 내림차순')
  await sortBy('이름', '')
  await expect(page).toHaveURL('/search')

  const facts = (index: number) =>
    page.getByRole('list', { name: '탐색 결과' }).locator(`dl > div:nth-child(${index}) dd`)
  await sortBy('도메인', ', 오름차순')
  await expect(facts(1).first()).toHaveText('도메인1')
  await sortBy('도메인', ', 내림차순')
  await expect(facts(1).first()).toHaveText('도메인2')
  // 경로가 똑같은 항목끼리 모임
  await page.goto('/search?node=portal-mssql.commerce.sales')
  await sortBy('그룹', ', 오름차순')
  await expect(page).toHaveURL(/sort=group-asc$/)
  await expect(names).toHaveText(['orders', 'daily_sales', 'sale_date', 'order_id', 'status'])
  await sortBy('그룹', ', 내림차순')
  await expect(names).toHaveText(['order_id', 'status', 'sale_date', 'orders', 'daily_sales'])
  await page.goto('/search')
  await sortBy('소유자', ', 오름차순')
  await expect(page).toHaveURL('/search?sort=owner-asc')
  await expect(facts(2).first()).toHaveText('경영기획팀')

  // 좁은 화면에서도 정렬할 수 있음
  await page.setViewportSize({ width: 390, height: 800 })
  await sortBy('사용량', ', 내림차순')
  await expect(names.first()).toHaveText('daily_revenue')
})

test('하위 항목이 많으면 페이지로 나누고, 새로고침과 뒤로 가기에도 유지된다', async ({ page }) => {
  await page.goto('/search?node=portal-trino.marketing.campaign&type=Table')
  const names = page.getByRole('list', { name: '탐색 결과' }).getByRole('heading')
  await expect(names).toHaveCount(10)
  await page.getByRole('button', { name: '2페이지' }).click()
  await expect(names).toHaveText(['push_messages', 'email_logs'])
  await expect(page).toHaveURL(/node=portal-trino\.marketing\.campaign&type=Table&page=2$/)
  await page.reload()
  await expect(names).toHaveText(['push_messages', 'email_logs'])

  // 다른 항목으로 이동하면 페이지가 남지 않고, 뒤로 가면 보던 페이지로 돌아옴
  await page.getByRole('treeitem', { name: /^marketing / }).click()
  await expect(page).toHaveURL(/node=portal-trino\.marketing&type=Table$/)
  await page.goBack()
  await expect(names).toHaveText(['push_messages', 'email_logs'])

  // 없는 페이지는 마지막 페이지로, 잘못된 값은 첫 페이지로 표시
  await page.goto('/search?node=portal-trino.marketing.campaign&type=Table&page=99')
  await expect(names).toHaveCount(2)
  await page.goto('/search?node=portal-trino.marketing.campaign&type=Table&page=abc')
  await expect(names).toHaveCount(10)
})

test('트리·데이터 자산·카드 선택에 따라 상세 정보가 바뀐다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/search?node=portal-mssql.commerce.sales')
  const detail = page.getByRole('complementary', { name: '상세 정보' })
  const title = detail.getByRole('heading', { level: 3 })

  // 처음에는 첫 번째 결과를 표시
  await expect(title).toHaveText('orders')
  await expect(detail.getByRole('listitem')).toHaveCount(2)

  await page.getByRole('button', { name: 'daily_sales 상세 정보 보기' }).click()
  await expect(title).toHaveText('daily_sales')
  await expect(page).toHaveURL(/&asset=portal-mssql\.commerce\.sales\.daily_sales$/)
  await page.reload()
  await expect(title).toHaveText('daily_sales')

  // 트리에서 유형을 바꾸면 새 결과의 첫 번째 항목으로 바뀜
  await page.getByRole('treeitem', { name: 'sales' }).click()
  await page.getByRole('treeitem', { name: '열들' }).click()
  await expect(title).toHaveText('order_id')

  // 결과가 없는 조건이면 상세 정보도 비움
  await page.goto('/search?node=portal-mssql.inventory&type=Table')
  await expect(page.getByText('조건에 맞는 데이터가 없습니다.')).toBeVisible()
  await expect(detail).toHaveCount(0)

  // 하위 항목이 없는 데이터로 이동하면 그 데이터를 표시
  await page.goto('/search?node=portal-mssql.commerce.sales.orders')
  await detail.getByRole('heading', { name: 'order_id' }).waitFor()
  await page.goto('/search?node=portal-mssql.commerce.sales.orders.status')
  await expect(title).toHaveText('status')
})

test('선택한 카드는 마우스를 올려도 선택 테두리가 유지된다', async ({ page }) => {
  await page.goto('/search?node=portal-mssql.commerce.sales')
  const cards = page.getByRole('list', { name: '탐색 결과' }).getByRole('listitem')
  const border = (index: number) =>
    cards.nth(index).evaluate((el) => getComputedStyle(el).borderTopColor)
  await expect(cards.first().getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  const selected = await border(0)
  const normal = await border(1)

  // 선택하지 않은 카드는 hover 테두리로 바뀜
  await cards.nth(1).hover()
  await expect.poll(() => border(1)).not.toBe(normal)
  expect(await border(1)).not.toBe(selected)

  await cards.first().hover()
  await expect.poll(() => border(1)).toBe(normal)
  expect(await border(0)).toBe(selected)
})

test('결과의 긴 경로는 가운데만 줄이고, 도메인 등은 넓을 때만 오른쪽에 보인다', async ({
  page,
}) => {
  const nodes = [
    ['Service', 'very-long-service-name'],
    ['Database', 'enterprise_data_warehouse_production'],
    ['Schema', 'monthly_regional_summary_archive'],
    ['Table', 'daily_revenue_by_region'],
    ['Column', 'revenue_date'],
  ] as const
  const [service, , schema, table] = nodes.map(([, name]) => name)
  // 맨 아래 항목부터 차례로 감싸 한 줄로 이어진 트리를 만듦
  const tree = nodes.reduceRight<object[]>(
    (children, [type, name]) => [{ id: name, name, type, children }],
    [],
  )
  await page.route('**/api/search**', (route) => route.fulfill({ json: { tree } }))
  const item = page
    .getByRole('list', { name: '탐색 결과' })
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'revenue_date', exact: true }) })
  const path = item.locator('p').filter({ hasText: service })
  const fullPath = nodes.slice(0, -1).map(([, name]) => name)
  const isCut = (text: string) =>
    path
      .locator('> span')
      .filter({ hasText: text })
      .evaluate((el) => el.scrollWidth > el.clientWidth)
  const factsBeside = async () =>
    (await item.locator('dd').first().boundingBox())!.y < (await path.boundingBox())!.y

  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('/search')
  await expect(path).toBeVisible()
  expect([await isCut(service!), await isCut(schema!), await isCut(table!)]).toEqual([
    false,
    true,
    false,
  ])
  expect(await factsBeside()).toBe(true)
  await expect(item.getByRole('button')).toHaveAttribute('title', fullPath.join(' / '))
  // 제목은 목록 위에 한 번만 보이고, 열이 항목의 값과 맞음
  const header = page.getByRole('button', { name: '소유자 정렬' })
  const owner = item.locator('dd').nth(1)
  expect((await header.boundingBox())!.x).toBeCloseTo((await owner.boundingBox())!.x, 0)
  expect((await item.locator('dt').first().boundingBox())!.width).toBeLessThanOrEqual(1)

  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/search')
  await expect(path).toBeVisible()
  expect(await factsBeside()).toBe(false)
  expect((await item.locator('dt').first().boundingBox())!.width).toBeGreaterThan(10)
  expect(await page.locator('[data-scroll-area]').evaluate((el) => el.scrollWidth)).toBe(390)
})

test('좁은 화면에서는 카드를 누르면 상세 정보가 열리고 뒤로 가기로 닫힌다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/search?node=portal-mssql.commerce.sales')
  const card = page.getByRole('button', { name: 'orders 상세 정보 보기' })
  await expect(card).toBeVisible()
  const sheet = page.getByRole('dialog', { name: '상세 정보' })
  await expect(sheet).toBeHidden()

  await card.click()
  await expect(sheet.getByRole('heading', { level: 3 })).toHaveText('orders')
  await page.goBack()
  await expect(sheet).toBeHidden()

  await page.goto('/search?node=portal-mssql.commerce&type=Schema')
  await page.getByRole('button', { name: 'sales 상세 정보 보기' }).click()
  await sheet.getByRole('link', { name: 'orders' }).click()
  await expect(sheet).toBeHidden()
  await expect(page).toHaveURL(/sales\.orders$/)
})
