<script setup lang="ts">
import 'vue-sonner/style.css'
import { Toaster } from '@/components/ui/sonner'
import { useDarkMode } from '@/composables/useDarkMode'

// GNB가 없는 화면(로그인 등)에도 저장한 다크 모드를 적용
const isDark = useDarkMode()
</script>

<template>
  <RouterView />
  <Toaster :theme="isDark ? 'dark' : 'light'" />
</template>
