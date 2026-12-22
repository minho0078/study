import { computed } from 'vue'
import { useRoute, type RouteRecordNormalized } from 'vue-router'
import type { BreadcrumbEntry, BreadcrumbSibling } from '@/components/common'

/** 상위 라우트 경로 기준으로 하위 라우트의 전체 경로를 만든다 */
function joinPath(parentPath: string, childPath: string) {
  if (childPath.startsWith('/')) return childPath
  return `${parentPath.replace(/\/$/, '')}/${childPath}`
}

/**
 * 현재 라우트에서 브레드크럼을 만든다.
 * route.matched(상위 → 현재 라우트) 중 meta.breadcrumb 이 있는 것만 사용하고,
 * name 이 있는 라우트(실제 화면)는 링크, name 이 없는 그룹 라우트는 텍스트로 표시한다.
 * 각 항목에는 같은 상위 라우트 아래의 같은 단계 메뉴(siblings)를 함께 담는다.
 * (meta.breadcrumbScope 가 같은 것끼리. 그룹 라우트로 이동하면 redirect 로 첫 화면이 열림)
 * 새로고침·뒤로 가기·주소 공유 시에도 URL 기준이라 항상 일치한다.
 */
export function useBreadcrumbs() {
  const route = useRoute()

  function siblingsOf(
    parent: RouteRecordNormalized | undefined,
    current: RouteRecordNormalized,
  ): BreadcrumbSibling[] {
    if (!parent) return []
    const scope = current.meta.breadcrumbScope

    return parent.children
      .filter((child) => child.meta?.breadcrumb && child.meta.breadcrumbScope === scope)
      .map((child) => {
        const path = joinPath(parent.path, child.path)
        return {
          title: child.meta!.breadcrumb!,
          to: child.name ? { name: child.name, params: route.params } : path,
          active: path === current.path,
        }
      })
  }

  return computed<BreadcrumbEntry[]>(() =>
    route.matched.flatMap((record, index) =>
      record.meta.breadcrumb
        ? [
            {
              title: record.meta.breadcrumb,
              to: record.name ? { name: record.name, params: route.params } : undefined,
              siblings: siblingsOf(route.matched[index - 1], record),
            },
          ]
        : [],
    ),
  )
}
