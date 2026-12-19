<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShieldX } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

// 가드나 http 인터셉터가 ?from=원래경로 를 붙여서 보내줌
const from = computed(() => (typeof route.query.from === 'string' ? route.query.from : ''))
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
    <ShieldX class="size-12 text-muted-foreground" />

    <h1 class="text-2xl font-semibold">접근 권한이 없습니다</h1>

    <p class="text-sm text-muted-foreground">
      <template v-if="from">
        <code class="rounded bg-muted px-1">{{ from }}</code> 페이지를 볼 수 있는 권한이
        없습니다.<br />
      </template>
      필요하면 관리자에게 권한을 요청하세요.
    </p>

    <p v-if="auth.user" class="text-xs text-muted-foreground">
      현재 계정: {{ auth.user.name }} ({{ auth.user.roles.join(', ') || '권한 없음' }})
    </p>

    <div class="flex gap-2">
      <Button variant="outline" @click="router.back()">이전 페이지</Button>
      <Button @click="router.push({ name: 'dashboard' })">홈으로</Button>
    </div>
  </main>
</template>
