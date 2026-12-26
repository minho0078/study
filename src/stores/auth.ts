import { isAxiosError } from 'axios'
import { computed, ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import { authApi, type Role, type User } from '@/api/auth'

/** 역할을 여러 개 받으면 앞에 있는 것을 사용 */
const ROLE_PRIORITY: Role[] = ['SUPER_ADMIN', 'ADMIN', 'USER']

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  /** /auth/me를 한 번이라도 확인했는지 */
  const loaded = ref(false)
  const loading = ref(false)
  /** 서버 오류 등으로 확인하지 못한 이유. 로그인하지 않은 것(401)은 실패가 아님 */
  const loadError = shallowRef<Error | null>(null)
  let pending: Promise<void> | null = null

  const isLoggedIn = computed(() => user.value !== null)
  /** user가 없을 때 화면에 대신 표시할 상태 */
  const userStatus = computed(() => {
    if (loading.value) return 'loading'
    return loadError.value ? 'error' : 'guest'
  })

  /** 현재 사용자의 역할. 아는 역할이 없으면 USER로 보고, 사용자를 모르면 undefined */
  const role = computed<Role | undefined>(() => {
    const mine = user.value?.roles
    return mine && (ROLE_PRIORITY.find((item) => mine.includes(item)) ?? 'USER')
  })

  /** 현재 역할이 넘긴 역할 중 하나면 true. ADMIN이라고 USER의 화면까지 볼 수 있는 것은 아님 */
  function hasRole(...roles: Role[]) {
    return !!role.value && roles.includes(role.value)
  }

  /** 세션 쿠키로 로그인 상태 복원. 동시에 여러 번 불려도 요청은 한 번만 */
  function fetchMe() {
    if (pending) return pending
    loading.value = true
    pending = authApi
      .me()
      .then((data) => {
        user.value = data
        loadError.value = null
      })
      .catch((error: Error) => {
        user.value = null
        loadError.value = isAxiosError(error) && error.response?.status === 401 ? null : error
      })
      .finally(() => {
        loaded.value = true
        loading.value = false
        pending = null
      })
    return pending
  }

  /** SPA 라우팅이 아니라 페이지 이동 (백엔드 → IdP로 가야 하므로) */
  function login(redirect = '/') {
    window.location.href = authApi.loginUrl(redirect)
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      user.value = null
      window.location.href = '/login'
    }
  }

  /** 세션 만료(401) 때 상태만 비움 */
  function clear() {
    user.value = null
  }

  return {
    user,
    loaded,
    loading,
    loadError,
    userStatus,
    isLoggedIn,
    role,
    hasRole,
    fetchMe,
    login,
    logout,
    clear,
  }
})
