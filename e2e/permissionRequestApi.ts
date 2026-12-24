import type { Page, Request } from '@playwright/test'

const API = '**/api/permission-requests'

// 신청(POST)과 신청 내역 조회(GET)의 주소가 같으므로 신청만 골라 처리

/** 권한 신청에 정해 둔 상태로 응답. 신청할 때마다 onRequest를 호출 */
export const mockPermissionRequest = (page: Page, status: number, onRequest?: () => void) =>
  page.route(API, (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    onRequest?.()
    return route.fulfill({ status })
  })

/** 권한 신청이 전송될 때까지 기다림 */
export const waitForPermissionRequest = (page: Page) =>
  page.waitForRequest(
    (request: Request) =>
      request.method() === 'POST' && new URL(request.url()).pathname === '/api/permission-requests',
  )
