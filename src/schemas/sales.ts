import type { Ref } from 'vue'
import { z } from 'zod'

export const SalesRow = z.object({
  id: z.number().int(),
  date: z.string(),
  store: z.string(),
  product: z.string(),
  qty: z.number().int(),
  amount: z.coerce.number(), // Parquet int64는 BigInt로 오므로 number로 맞춘다
})
export type SalesRow = z.infer<typeof SalesRow>

export const SALES_COLUMNS = ['id', 'date', 'store', 'product', 'qty', 'amount'] as const

// JSON 페이지 API 응답: 겉모양만 검증하고 rows는 그대로 받는다
export const PageResponse = z.object({
  total: z.number().int().nonnegative(),
  rows: z.array(z.unknown()),
})

// 서버가 결과 크기를 보고 형식을 정해 주는 조회 계획 스키마
export const SalesPlan = z.discriminatedUnion('format', [
  z.object({ format: z.literal('json'), total: z.number() }),
  z.object({ format: z.literal('parquet'), total: z.number(), url: z.url() }),
])
export type SalesPlan = z.infer<typeof SalesPlan>

// 두 소스가 함께 지키는 인터페이스
export interface RowSource<T> {
  total: Ref<number>
  ensure: (index: number) => void
  getRow: (index: number) => T | undefined
  init: () => Promise<void>
}
