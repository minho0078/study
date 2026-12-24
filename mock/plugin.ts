import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'
import { resolveMock } from './resolve.ts'

function middleware(req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) {
  try {
    const mock = resolveMock(req.method ?? 'GET', req.url ?? '/')
    if (!mock) return next()
    res.statusCode = mock.status ?? 200
    // 개발자 도구에서 실제 API의 응답과 구분하기 위한 표시
    res.setHeader('X-Api-Mock', 'true')
    if (mock.body === undefined) return res.end()
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(mock.body))
  } catch (error) {
    next(error)
  }
}

/**
 * API_MOCK=true이면 개발 서버와 미리보기 서버가 /api 요청에 목업으로 응답 (handlers.ts에 있는 API만)
 * 서버에서만 동작하므로 빌드 결과물에는 목업이 들어가지 않음
 */
export function apiMock(): Plugin {
  let enabled = false
  return {
    name: 'api-mock',
    configResolved({ mode, envDir }) {
      enabled = loadEnv(mode, envDir || process.cwd(), 'API_').API_MOCK === 'true'
    },
    configureServer({ middlewares }) {
      if (enabled) middlewares.use('/api', middleware)
    },
    configurePreviewServer({ middlewares }) {
      if (enabled) middlewares.use('/api', middleware)
    },
  }
}
