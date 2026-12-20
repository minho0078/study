import { http } from '@/api/http'
import { PageResponse, type RowSource } from '@/schemas/sales'
import { useChunkedRows, type ChunkedRowsControls, type ChunkedRowsOptions } from './useChunkedRows'

export interface JsonPageQuery {
  offset: number
  limit: number
  [key: string]: unknown
}

export interface UseJsonSourceOptions extends ChunkedRowsOptions {
  /** 기본값은 공통 Axios 인스턴스(http.get). 데모·테스트에서는 모의 응답 함수를 주입할 수 있다. */
  fetcher?: (path: string, params: JsonPageQuery) => Promise<unknown>
}

export function useJsonSource<T>(
  path: string,
  params: Record<string, unknown> = {},
  options: UseJsonSourceOptions = {},
): RowSource<T> & ChunkedRowsControls {
  const { fetcher, ...chunkOptions } = options

  const requestPage =
    fetcher ??
    (async (url: string, query: JsonPageQuery) => {
      const { data } = await http.get<unknown>(url, { params: query })
      return data
    })

  const src = useChunkedRows<T>(
    ['rows', 'json', path, params],
    async (start, end) => {
      const data = await requestPage(path, { ...params, offset: start, limit: end - start })
      return PageResponse.parse(data).rows as T[]
    },
    chunkOptions,
  )

  async function init() {
    const data = await requestPage(path, { ...params, offset: 0, limit: 0 })
    src.total.value = PageResponse.parse(data).total
  }

  return { ...src, init }
}
