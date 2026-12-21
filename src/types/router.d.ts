import 'vue-router'

export {}

// route.meta에 쓸 수 있는 값을 타입으로 정의
declare module 'vue-router' {
  interface RouteMeta {
    /** true면 로그인 없이 접근 가능 */
    public?: boolean
    /** 이 중 하나라도 가지고 있으면 접근 가능 */
    roles?: string[]
    /** 사이드바 메뉴 이름 (없으면 메뉴에 안 나옴) */
    title?: string
    /** 브레드크럼에 표시할 이름 (없으면 브레드크럼에서 제외) */
    breadcrumb?: string
  }
}
