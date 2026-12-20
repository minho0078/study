import type { SalesRow } from '@/schemas/sales'

// 예제 매출 데이터 생성기. 서버(Parquet 파일 생성)와 페이지(JSON API 모의 응답)가 같은 규칙으로 같은 행을 만든다.
export const TOTAL = 100_000

// 10만 행 전체를 JSON({ total, rows })으로 직렬화했을 때의 약식 크기와 Parquet 파일 크기
export const FULL_JSON_MB = '9.52 MB'
export const PARQUET_FILE_MB = '0.56 MB'

const STORES = ['미주네', '숲속'] as const
const PRODUCTS: readonly (readonly [string, number])[] = [
  ['초코 콘', 1800],
  ['바닐라 바', 1200],
  ['딸기 아이스', 1500],
  ['녹차 모나카', 2000],
  ['쿠키 샌드', 2200],
  ['망고 셔벗', 1700],
  ['팥 빙수바', 2500],
  ['요거트 컵', 1600],
]

function rng(initialSeed: number) {
  let seed = initialSeed
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function dateOf(i: number) {
  const day = Math.floor((i * 353) / TOTAL)
  const d = new Date(Date.UTC(2026, 0, 1 + day))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}

export function row(i: number): SalesRow {
  const r = rng(i * 7919 + 17)
  const picked = PRODUCTS[Math.floor(r() * PRODUCTS.length)] ?? PRODUCTS[0]!
  const [product, price] = picked
  const qty = 1 + Math.floor(r() * 5)
  const store = STORES[Math.floor(r() * STORES.length)] ?? STORES[0]
  return {
    id: i + 1,
    date: dateOf(i),
    store,
    product,
    qty,
    amount: qty * price,
  }
}

export function rows(start: number, end: number): SalesRow[] {
  const out: SalesRow[] = []
  for (let i = start; i < end; i++) out.push(row(i))
  return out
}
