import type { Component } from 'vue'

/** 사이드바 메인 메뉴 하위 항목 */
export interface NavSubItem {
  title: string
  url: string
}

/** 사이드바 메인 메뉴 (하위 메뉴가 있으면 접고 펼 수 있음) */
export interface NavItem {
  title: string
  url: string
  icon?: Component
  /** 처음에 펼쳐 둘지 여부 */
  isActive?: boolean
  items?: NavSubItem[]
}

/** 사이드바 프로젝트(바로가기) 항목 */
export interface NavProject {
  name: string
  url: string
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

/** 사이드바 상단 팀 전환 항목 */
export interface Team {
  name: string
  logo: Component
  plan: string
}

/** 페이지 헤더 브레드크럼 항목 (마지막 항목은 현재 페이지) */
export interface BreadcrumbEntry {
  title: string
  href?: string
}
