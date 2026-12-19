<script setup lang="ts">
import { usePermission } from '@/composables/usePermission'

const { user, can } = usePermission()
</script>

<template>
  <section class="space-y-2">
    <h1 class="text-2xl font-semibold">대시보드</h1>
    <p class="text-muted-foreground">{{ user?.name }}님, 환영합니다.</p>

    <p v-if="can('ADMIN', 'MANAGER')" class="text-sm">회원 관리 메뉴를 사용할 수 있습니다.</p>
  </section>
</template>
