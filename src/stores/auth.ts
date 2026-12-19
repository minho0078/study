import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi, type User } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  /** /auth/me를 한 번이라도 확인했는지 */
  const loaded = ref(false)
  let pending: Promise<void> | null = null

  const isLoggedIn = computed(() => user.value !== null)

  /** 넘긴 역할 중 하나라도 있으면 true */
  function hasRole(...roles: string[]) {
    const mine = user.value?.roles ?? []
    return roles.some((role) => mine.includes(role))
  }

  /** 세션 쿠키로 로그인 상태 복원. 동시에 여러 번 불려도 요청은 한 번만 */
  function fetchMe() {
    if (pending) return pending
    pending = authApi
      .me()
      .then((data) => {
        user.value = data
      })
      .catch(() => {
        user.value = null
      })
      .finally(() => {
        loaded.value = true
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

  return { user, loaded, isLoggedIn, hasRole, fetchMe, login, logout, clear }
})
