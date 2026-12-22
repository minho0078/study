import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import {
  Archive,
  Boxes,
  CloudUpload,
  Combine,
  Container,
  Cylinder,
  Database,
  DatabaseZap,
  Droplets,
  FileStack,
  FolderTree,
  Funnel,
  HardDrive,
  HardDriveDownload,
  Layers,
  Package,
  Server,
  Settings2,
  Sheet,
  Warehouse,
  WavesHorizontal,
  Workflow,
} from '@lucide/vue'
import type { NavItem, NavSubItem, Zone } from '@/components/common'

// /sidebar 예제 페이지의 사이드바 메뉴(zone · platform · project)와 하위 라우트
// 메뉴와 라우트를 같은 데이터에서 만들어, 메뉴가 없는 라우트를 가리키는 일이 없게 함
// 묶음(zone · platform 등)은 별도 화면이 없어 name 없이 첫 하위 메뉴로 redirect
// → 브레드크럼에서는 링크가 아닌 텍스트로 표시됨 (useBreadcrumbs 참고)

type PageComponent = RouteRecordRaw['component']

// 전용 페이지가 없는 메뉴가 공통으로 쓰는 예제 본문
const demoPage = () => import('@/views/SidebarDemoPage.vue')

// 전용 페이지를 쓰는 메뉴 (라우트 name 기준)
const pages: Record<string, PageComponent> = {
  'sidebar-zone1-platform1-1': () => import('@/views/HistoryPage.vue'),
}

interface DemoZone {
  name: string
  plan: string
  /** platform 마다 아이콘과 하위 메뉴 개수 */
  platforms: { icon: Component; size: number }[]
  /** project 마다 아이콘 */
  projects: Component[]
}

// 아이콘은 데이터레이크 느낌의 아이콘을 섞어서 지정
const demoZones: DemoZone[] = [
  {
    name: 'zone1',
    plan: 'Enterprise',
    platforms: [
      { icon: WavesHorizontal, size: 3 },
      { icon: Layers, size: 3 },
      { icon: HardDrive, size: 3 },
    ],
    projects: [Warehouse, Cylinder, FolderTree, DatabaseZap, Sheet, Package],
  },
  {
    name: 'zone2',
    plan: 'Startup',
    platforms: [
      { icon: Workflow, size: 2 },
      { icon: CloudUpload, size: 3 },
    ],
    projects: [Droplets, Boxes, Archive, HardDriveDownload, Combine],
  },
  {
    name: 'zone3',
    plan: 'Free',
    platforms: [
      { icon: Server, size: 2 },
      { icon: Funnel, size: 2 },
    ],
    projects: [FileStack, Container],
  },
]

/** 화면이 있는 라우트 */
function page(path: string, name: string, title: string): RouteRecordRaw {
  return { path, name, component: pages[name] ?? demoPage, meta: { breadcrumb: title } }
}

/** 첫 번째 화면 라우트의 name (묶음 라우트의 redirect 대상) */
function firstPageName(record: RouteRecordRaw): string {
  return record.name ? String(record.name) : firstPageName(record.children![0]!)
}

/**
 * 화면이 없는 묶음 라우트
 * scope: 브레드크럼을 눌렀을 때 같은 단계 메뉴로 함께 보여 줄 묶음 (zone 끼리, platform 끼리 등)
 */
function group(
  path: string,
  title: string,
  scope: string,
  children: RouteRecordRaw[],
): RouteRecordRaw {
  return {
    path,
    redirect: { name: firstPageName(children[0]!) },
    meta: { breadcrumb: title, breadcrumbScope: scope },
    children,
  }
}

const subItems = (items: { title: string; name: string }[]): NavSubItem[] =>
  items.map(({ title, name }) => ({ title, to: { name } }))

// 모든 zone 이 같이 쓰는 Settings: /sidebar/settings/setting{n}
const settings = Array.from({ length: 4 }, (_, i) => ({
  title: `setting${i + 1}`,
  name: `sidebar-settings-setting${i + 1}`,
}))

const settingsMenu: NavItem = { title: 'Settings', icon: Settings2, items: subItems(settings) }

const settingsRoute = group(
  'settings',
  'Settings',
  'settings',
  settings.map(({ title, name }) => page(title, name, title)),
)

// zone 하나의 메뉴와 라우트
// /sidebar/{zone}/platform{n}/platform{n}-{m} · /sidebar/{zone}/projects/project{n}
function buildZone({ name: zone, plan, platforms, projects }: DemoZone) {
  const platformMenus = platforms.map(({ icon, size }, i) => {
    const platform = `platform${i + 1}`
    const items = Array.from({ length: size }, (_, j) => ({
      title: `${platform}-${j + 1}`,
      name: `sidebar-${zone}-${platform}-${j + 1}`,
    }))
    return { platform, icon, items }
  })

  const projectItems = projects.map((icon, i) => ({
    title: `project${i + 1}`,
    name: `sidebar-${zone}-project${i + 1}`,
    icon,
  }))

  const menu: Zone = {
    name: zone,
    logo: Database,
    plan,
    navMain: [
      ...platformMenus.map(({ platform, icon, items }) => ({
        title: platform,
        icon,
        items: subItems(items),
      })),
      settingsMenu,
    ],
    projects: projectItems.map(({ title, name, icon }) => ({ name: title, to: { name }, icon })),
  }

  const route = group(zone, zone, 'zone', [
    ...platformMenus.map(({ platform, items }) =>
      group(
        platform,
        platform,
        'platform',
        items.map(({ title, name }) => page(title, name, title)),
      ),
    ),
    group(
      'projects',
      'Projects',
      'projects',
      projectItems.map(({ title, name }) => page(title, name, title)),
    ),
  ])

  return { menu, route }
}

const builtZones = demoZones.map(buildZone)

/** 사이드바에 넘길 zone 목록 (zone 마다 Platform · Projects 메뉴가 다름) */
export const sidebarDemoZones: Zone[] = builtZones.map(({ menu }) => menu)

export const sidebarDemoRoutes: RouteRecordRaw[] = [
  ...builtZones.map(({ route }) => route),
  settingsRoute,
]
