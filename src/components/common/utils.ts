import type { BreadcrumbEntry } from './types'

/** 메뉴 경로(브레드크럼)를 비교용 키로 변환: [Playground, History] → 'Playground/History' */
export function trailKey(trail: BreadcrumbEntry[]): string {
  return trail.map((t) => t.title).join('/')
}
