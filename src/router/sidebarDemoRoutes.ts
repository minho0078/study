import type { RouteRecordRaw } from 'vue-router'

// /sidebar 예제 페이지의 하위 라우트
// 그룹(Playground 등)은 별도 화면이 없는 묶음이라 name 없이 첫 하위 메뉴로 redirect
// → 브레드크럼에서는 링크가 아닌 텍스트로 표시됨 (useBreadcrumbs 참고)

type PageComponent = RouteRecordRaw['component']

// 전용 페이지가 없는 메뉴가 공통으로 쓰는 예제 본문
const demoPage = () => import('@/views/SidebarDemoPage.vue')

// [경로, 메뉴 이름, 전용 페이지(생략 시 demoPage)]
type MenuItem = [path: string, title: string, component?: PageComponent]

function group(path: string, title: string, items: MenuItem[]) {
  const children: RouteRecordRaw[] = items.map(([childPath, childTitle, component]) => ({
    path: childPath,
    name: `sidebar-${path}-${childPath}`,
    component: component ?? demoPage,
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
    ['history', 'History', () => import('@/views/HistoryPage.vue')],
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
    ['zone', 'Zone'],
    ['billing', 'Billing'],
    ['limits', 'Limits'],
  ]),
  group('projects', 'Projects', [
    ['design-engineering', 'Design Engineering'],
    ['sales-marketing', 'Sales & Marketing'],
    ['travel', 'Travel'],
  ]),
]
