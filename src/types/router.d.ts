import 'vue-router'

export {}

// route.meta에 쓸 수 있는 값을 타입으로 정의
declare module 'vue-router' {
  interface RouteMeta {
    /** true면 로그인 없이 접근 가능 */
    public?: boolean
    /** 이 중 하나라도 가지고 있으면 접근 가능 */
    roles?: string[]
    /** GNB 레이아웃에서 화면이 자체 사이드바·main 영역을 가지면 true (레이아웃 여백 없음) */
    sidebar?: boolean
    /** 사이드바 메뉴 이름 (없으면 메뉴에 안 나옴) */
    title?: string
    /** 브레드크럼에 표시할 이름 (없으면 브레드크럼에서 제외) */
    breadcrumb?: string
    /**
     * 브레드크럼을 눌렀을 때 같은 단계 메뉴로 함께 보여 줄 묶음 이름
     * 같은 상위 라우트 아래에서 이 값이 같은 라우트끼리 목록에 나옴 (없으면 없는 것끼리)
     */
    breadcrumbScope?: string
  }
}
