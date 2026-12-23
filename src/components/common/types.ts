import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/** 사이드바 메인 메뉴 하위 항목 */
export interface NavSubItem {
  title: string
  to: RouteLocationRaw
  /** GNB 메가메뉴에서 제목 왼쪽에 표시할 아이콘 */
  icon?: Component
  /** GNB 메가메뉴에서 제목 아래에 표시할 설명 */
  description?: string
}

/** 사이드바 메인 메뉴 (하위 메뉴가 있으면 접고 펼 수 있음) */
export interface NavItem {
  title: string
  /** 하위 메뉴가 없을 때 이동할 라우트 */
  to?: RouteLocationRaw
  icon?: Component
  /** 처음에 펼쳐 둘지 여부 (현재 라우트가 하위 메뉴에 있으면 자동으로 펼쳐짐) */
  isActive?: boolean
  /** GNB 메가메뉴를 펼쳤을 때 맨 위에 표시할 안내 문구 */
  description?: string
  items?: NavSubItem[]
}

/** 사이드바 프로젝트(바로가기) 항목 */
export interface NavProject {
  name: string
  to: RouteLocationRaw
  icon: Component
}

/** 프로젝트 항목의 더보기 메뉴 액션 */
export type NavProjectAction = 'view' | 'share' | 'delete'

/** 사이드바 하단 사용자 정보 */
export interface SidebarUser {
  name: string
  email: string
  avatar?: string
}

/**
 * 사이드바 상단 zone 전환 항목
 * navMain · projects 를 지정하면 이 zone 을 선택했을 때 사이드바 메뉴가 그 목록으로 바뀜
 * (생략하면 AppSidebar 에 넘긴 navMain · projects 를 그대로 사용)
 */
export interface Zone {
  name: string
  logo: Component
  plan: string
  navMain?: NavItem[]
  projects?: NavProject[]
}

/** 페이지 헤더 브레드크럼 항목 (마지막 항목은 현재 페이지) */
export interface BreadcrumbEntry {
  title: string
  /** 이동할 라우트. 없으면 링크가 아닌 텍스트로 표시 (화면이 없는 그룹 등) */
  to?: RouteLocationRaw
  /** 같은 단계의 메뉴 목록 (2개 이상이면 브레드크럼을 눌러 목록을 펼침) */
  siblings?: BreadcrumbSibling[]
}

/** 브레드크럼 항목과 같은 단계의 메뉴 */
export interface BreadcrumbSibling {
  title: string
  to: RouteLocationRaw
  /** 현재 브레드크럼 항목인지 여부 */
  active: boolean
}

/** 트리 항목 이름 옆에 붙이는 상태 배지 */
export interface TreeItemStatus {
  label: string
  class: string
  /** 새로 선택할 수 없음 (이미 선택된 항목을 해제하는 것은 가능) */
  disabled: boolean
}

/** 표 정렬 방향 (aria-sort 값) */
export type SortDirection = 'ascending' | 'descending'
