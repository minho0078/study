import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { BreadcrumbEntry } from '@/components/common'

/**
 * 현재 라우트에서 브레드크럼을 만든다.
 * route.matched(상위 → 현재 라우트) 중 meta.breadcrumb 이 있는 것만 사용하고,
 * name 이 있는 라우트(실제 화면)는 링크, name 이 없는 그룹 라우트는 텍스트로 표시한다.
 * 새로고침·뒤로 가기·주소 공유 시에도 URL 기준이라 항상 일치한다.
 */
export function useBreadcrumbs() {
  const route = useRoute()

  return computed<BreadcrumbEntry[]>(() =>
    route.matched
      .filter((record) => record.meta.breadcrumb)
      .map((record) => ({
        title: record.meta.breadcrumb!,
        to: record.name ? { name: record.name, params: route.params } : undefined,
      })),
  )
}
