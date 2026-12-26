import 'vue-router'
import type { Role } from '@/api/auth'

export {}

// route.meta에 쓸 수 있는 값을 타입으로 정의
declare module 'vue-router' {
  interface RouteMeta {
    /** true면 로그인 없이 접근 가능 */
    public?: boolean
    /** 이 역할만 접근 가능. 없으면 모든 역할이 접근 가능 */
    roles?: Role[]
    /** GNB 레이아웃에서 화면이 자체 사이드바·main 영역을 가지면 true (레이아웃 여백 없음) */
    sidebar?: boolean
  }
}
