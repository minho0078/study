import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/** GNB 메뉴의 하위 항목 */
export interface NavSubItem {
  title: string
  to: RouteLocationRaw
  /** 메가메뉴에서 제목 왼쪽에 표시할 아이콘 */
  icon?: Component
  /** 메가메뉴에서 제목 아래에 표시할 설명 */
  description?: string
}

/** GNB 메뉴 (하위 메뉴가 있으면 메가메뉴로 펼침) */
export interface NavItem {
  title: string
  /** 하위 메뉴가 없을 때 이동할 라우트 */
  to?: RouteLocationRaw
  icon?: Component
  /** 메가메뉴를 펼쳤을 때 맨 위에 표시할 안내 문구 */
  description?: string
  items?: NavSubItem[]
}

/** GNB 프로필 메뉴에 표시할 사용자 정보 */
export interface GnbUser {
  name: string
  email: string
  avatar?: string
}

/** GNB에 사용자 정보가 없는 이유: 불러오는 중, 불러오지 못함, 로그인하지 않음 */
export type GnbUserStatus = 'loading' | 'error' | 'guest'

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
