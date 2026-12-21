import type { RouteRecordRaw } from 'vue-router'

// /sidebar 예제 페이지의 하위 라우트
// 그룹(Playground 등)은 별도 화면이 없는 묶음이라 name 없이 첫 하위 메뉴로 redirect
// → 브레드크럼에서는 링크가 아닌 텍스트로 표시됨 (useBreadcrumbs 참고)

const contentPage = () => import('@/views/SidebarDemoPage.vue')

function group(path: string, title: string, items: [path: string, title: string][]) {
  const children: RouteRecordRaw[] = items.map(([childPath, childTitle]) => ({
    path: childPath,
    name: `sidebar-${path}-${childPath}`,
    component: contentPage,
    meta: { breadcrumb: childTitle },
  }))

  return {
    path,
    redirect: { name: children[0]!.name! },
    meta: { breadcrumb: title },
    children,
  } satisfies RouteRecordRaw
}

export const sidebarDemoRoutes: RouteRecordRaw[] = [
  group('playground', 'Playground', [
    ['history', 'History'],
    ['starred', 'Starred'],
    ['settings', 'Settings'],
  ]),
  group('models', 'Models', [
    ['genesis', 'Genesis'],
    ['explorer', 'Explorer'],
    ['quantum', 'Quantum'],
  ]),
  group('documentation', 'Documentation', [
    ['introduction', 'Introduction'],
    ['get-started', 'Get Started'],
    ['tutorials', 'Tutorials'],
    ['changelog', 'Changelog'],
  ]),
  group('settings', 'Settings', [
    ['general', 'General'],
    ['team', 'Team'],
    ['billing', 'Billing'],
    ['limits', 'Limits'],
  ]),
  group('projects', 'Projects', [
    ['design-engineering', 'Design Engineering'],
    ['sales-marketing', 'Sales & Marketing'],
    ['travel', 'Travel'],
  ]),
]
