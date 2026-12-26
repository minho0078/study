import { handlers } from './handlers.ts'

export interface MockRequest {
  /** 주소의 :이름 자리에 들어온 값 */
  params: Record<string, string | undefined>
  query: URLSearchParams
  /** JSON으로 보낸 요청 본문 */
  body?: unknown
}
export interface MockResponse {
  /** 기본값 200 */
  status?: number
  /** JSON으로 보낼 응답 본문 */
  body?: unknown
}
export type MockHandler = (request: MockRequest) => MockResponse

const routes = Object.entries(handlers).map(([route, handler]) => {
  const [method, path] = route.split(' ') as [string, string]
  return { method, segments: path.split('/'), handler }
})

/** 요청에 맞는 목업. 요청 본문을 넘기면 응답을 돌려줌. 등록하지 않은 API면 undefined */
export function findMock(method: string, url: string) {
  const { pathname, searchParams: query } = new URL(url, 'http://localhost')
  const parts = pathname.split('/')
  for (const { method: routeMethod, segments, handler } of routes) {
    if (routeMethod !== method || segments.length !== parts.length) continue
    const params: MockRequest['params'] = {}
    const matched = segments.every((segment, index) => {
      if (!segment.startsWith(':')) return segment === parts[index]
      params[segment.slice(1)] = decodeURIComponent(parts[index]!)
      return !!parts[index]
    })
    if (matched) return (body?: unknown): MockResponse => handler({ params, query, body })
  }
}

/** 요청에 맞는 목업 응답. 등록하지 않은 API면 undefined */
export const resolveMock = (method: string, url: string, body?: unknown) =>
  findMock(method, url)?.(body)
