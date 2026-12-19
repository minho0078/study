<script setup lang="ts">
import { useRouter } from 'vue-router'
import { FileQuestion } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const router = useRouter()
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
    <FileQuestion class="size-12 text-muted-foreground" />
    <h1 class="text-2xl font-semibold">페이지를 찾을 수 없습니다</h1>
    <p class="text-sm text-muted-foreground">주소가 잘못되었거나 삭제된 페이지입니다.</p>
    <Button @click="router.push({ name: 'dashboard' })">홈으로</Button>
  </main>
</template>
