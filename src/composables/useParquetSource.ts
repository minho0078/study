import {
  asyncBufferFromUrl,
  cachedAsyncBuffer,
  parquetMetadataAsync,
  parquetReadObjects,
  type AsyncBuffer,
  type FileMetaData,
  type ParquetRow,
} from 'hyparquet'
import type { z } from 'zod'
import { authFetch } from '@/api/http'
import type { RowSource } from '@/schemas/sales'
import { useChunkedRows, type ChunkedRowsControls, type ChunkedRowsOptions } from './useChunkedRows'

export interface ByteRangeLog {
  start: number
  end: number
}

export interface ParquetInitInfo {
  byteLength: number
  magicHex: string
  magicAscii: string
  metadata: FileMetaData
  ranges: ByteRangeLog[]
}

export interface ParquetDecodeInfo<T> {
  start: number
  end: number
  durationMs: number
  rowGroupIndex: number
  ranges: ByteRangeLog[]
  firstRawRow: ParquetRow | undefined
  firstParsedRow: T | undefined
}

export interface UseParquetSourceOptions<T> extends ChunkedRowsOptions {
  headers?: Record<string, string>
  /**
   * 파일 요청에 쓸 fetch. 기본값은 401/403을 Axios 인터셉터와 같은 핸들러로 처리하는 authFetch.
   * 서명 URL(다른 출처)처럼 앱 인증과 무관한 파일이면 globalThis.fetch를 넘긴다.
   */
  fetch?: typeof globalThis.fetch
  initialFetchSize?: number
  /** 네트워크 지연을 재현할 때(데모용) ms를 반환 */
  delayMs?: () => number
  onRangeRequest?: (start: number, end: number) => void
  onMetadataReady?: (info: ParquetInitInfo) => void
  onChunkDecoded?: (info: ParquetDecodeInfo<T>) => void
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function useParquetSource<S extends z.ZodType>(
  url: string,
  schema: S,
  columns: readonly string[],
  options: UseParquetSourceOptions<z.output<S>> = {},
): RowSource<z.output<S>> & ChunkedRowsControls {
  type Row = z.output<S>

  const {
    headers,
    fetch: fetchFn = authFetch,
    initialFetchSize = 32_768,
    delayMs,
    onRangeRequest,
    onMetadataReady,
    onChunkDecoded,
    ...chunkOptions
  } = options

  let file: AsyncBuffer | null = null
  let metadata: FileMetaData | null = null
  let pendingRanges: ByteRangeLog[] = []
  let readQueue: Promise<unknown> = Promise.resolve()

  async function readSlice(start: number, end: number): Promise<Row[]> {
    if (!file || !metadata) throw new Error('Parquet 소스가 아직 초기화되지 않았습니다.')

    pendingRanges = []
    const t0 = performance.now()
    const raw = await parquetReadObjects({
      file,
      metadata,
      columns: [...columns],
      rowStart: start,
      rowEnd: end,
    })
    const durationMs = Math.round(performance.now() - t0)
    const ranges = [...pendingRanges]
    const parsed = raw.map((r) => schema.parse(r))

    const rgRows = Number(metadata.row_groups[0]?.num_rows ?? 1)
    const rowGroupIndex = Math.floor(start / rgRows) + 1

    onChunkDecoded?.({
      start,
      end,
      durationMs,
      rowGroupIndex,
      ranges,
      firstRawRow: raw[0],
      firstParsedRow: parsed[0],
    })

    return parsed
  }

  const src = useChunkedRows<Row>(
    ['rows', 'parquet', url, columns],
    (start, end) => {
      // 같은 row group의 청크가 동시에 요청될 때 순서대로 읽어 이미 받은 바이트를 재사용한다
      const run = readQueue.then(() => readSlice(start, end))
      readQueue = run.catch(() => {})
      return run
    },
    chunkOptions,
  )

  async function init() {
    if (file && metadata) {
      src.total.value = Number(metadata.num_rows)
      return
    }

    const raw = await asyncBufferFromUrl({
      url,
      fetch: fetchFn,
      requestInit: headers ? { headers } : undefined,
    })

    const tracked: AsyncBuffer = {
      byteLength: raw.byteLength,
      async slice(start, end = raw.byteLength) {
        const wait = delayMs?.() ?? 0
        if (wait > 0) await sleep(wait)
        onRangeRequest?.(start, end)
        pendingRanges.push({ start, end })
        return raw.slice(start, end)
      },
    }

    file = cachedAsyncBuffer(tracked, { minSize: 0 })
    pendingRanges = []
    metadata = await parquetMetadataAsync(file, { initialFetchSize })
    const initRanges = [...pendingRanges]

    // 이미 받아 둔 파일 끝 푸터의 마지막 4바이트(Parquet 매직 바이트 "PAR1")를 추가 요청 없이 확인
    const tailBuf = await file.slice(file.byteLength - 4, file.byteLength)
    const tail = new Uint8Array(tailBuf)
    const magicHex = [...tail].map((b) => b.toString(16).padStart(2, '0')).join(' ')
    const magicAscii = String.fromCharCode(...tail)

    src.total.value = Number(metadata.num_rows)

    onMetadataReady?.({
      byteLength: raw.byteLength,
      magicHex,
      magicAscii,
      metadata,
      ranges: initRanges,
    })
  }

  return { ...src, init }
}
