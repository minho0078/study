import { computed, ref, type ComputedRef, type Ref } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import type { RowSource } from '@/schemas/sales'

export interface ChunkedRowsOptions {
  chunkSize?: number
  onCacheMiss?: (chunkIndex: number, start: number, end: number) => void
  onChunkLoaded?: (chunkIndex: number, start: number, end: number) => void
  onError?: (error: unknown) => void
}

export interface ChunkedRowsControls {
  version: Ref<number>
  cachedChunkCount: ComputedRef<number>
  clearCache: () => void
}

export function useChunkedRows<T>(
  key: readonly unknown[],
  fetchRange: (start: number, end: number) => Promise<T[]>,
  chunkSizeOrOptions: number | ChunkedRowsOptions = 1000,
): Omit<RowSource<T>, 'init'> & ChunkedRowsControls {
  const opts: ChunkedRowsOptions =
    typeof chunkSizeOrOptions === 'number' ? { chunkSize: chunkSizeOrOptions } : chunkSizeOrOptions
  const chunkSize = opts.chunkSize ?? 1000

  const queryClient = useQueryClient()
  const total = ref(0)
  const version = ref(0) // 청크가 도착하거나 캐시가 비워지면 화면을 다시 그리게 하는 신호
  const inflight = new Set<number>()

  const prefixKey = [...key, 'chunk', chunkSize] as const
  const chunkKey = (c: number) => [...prefixKey, c] as const

  function ensure(index: number) {
    if (total.value <= 0 || index < 0 || index >= total.value) return
    const c = Math.floor(index / chunkSize)
    if (queryClient.getQueryData(chunkKey(c)) !== undefined || inflight.has(c)) return

    const start = c * chunkSize
    const end = Math.min(start + chunkSize, total.value)
    inflight.add(c)
    opts.onCacheMiss?.(c, start, end)

    queryClient
      .fetchQuery({
        queryKey: chunkKey(c),
        queryFn: () => fetchRange(start, end),
        staleTime: 5 * 60_000,
        gcTime: 10 * 60_000,
      })
      .then(() => {
        version.value++
        opts.onChunkLoaded?.(c, start, end)
      })
      .catch((err: unknown) => {
        opts.onError?.(err)
      })
      .finally(() => {
        inflight.delete(c)
      })
  }

  function getRow(index: number): T | undefined {
    void version.value // 반응성 추적용
    const rows = queryClient.getQueryData<T[]>(chunkKey(Math.floor(index / chunkSize)))
    return rows?.[index % chunkSize]
  }

  function clearCache() {
    queryClient.removeQueries({ queryKey: prefixKey })
    version.value++
  }

  const cachedChunkCount = computed(() => {
    void version.value
    return queryClient
      .getQueriesData<T[]>({ queryKey: prefixKey })
      .filter(([, data]) => data !== undefined).length
  })

  return { total, ensure, getRow, version, cachedChunkCount, clearCache }
}
