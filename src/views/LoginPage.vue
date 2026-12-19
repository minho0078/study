<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { LogIn } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/stores/auth'
import { safeRedirect } from '@/router/guards'

const route = useRoute()
const auth = useAuthStore()

const redirect = computed(() => safeRedirect(route.query.redirect))

// 세션 만료로 튕겨왔거나, 백엔드 콜백이 실패해서 ?error=... 로 돌아온 경우
const message = computed(() => {
  if (route.query.expired) return '세션이 만료되었습니다. 다시 로그인해 주세요.'
  if (route.query.error === 'access_denied') return '로그인 동의가 취소되었습니다.'
  if (route.query.error) return '로그인 중 문제가 발생했습니다. 다시 시도해 주세요.'
  return ''
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-muted/40 p-4">
    <Card class="w-full max-w-sm">
      <CardHeader class="text-center">
        <CardTitle class="text-xl">관리자 페이지</CardTitle>
        <CardDescription>사내 계정으로 로그인하세요</CardDescription>
      </CardHeader>

      <CardContent class="space-y-4">
        <p v-if="message" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {{ message }}
        </p>

        <Button class="w-full" @click="auth.login(redirect)">
          <LogIn class="size-4" />
          사내 계정으로 로그인
        </Button>
      </CardContent>
    </Card>
  </main>
</template>
