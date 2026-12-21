<script setup lang="ts">
import { useRoute } from 'vue-router'

// /sidebar 하위 메뉴들이 공통으로 쓰는 예제 본문
const route = useRoute()
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
    <h1 class="text-lg font-semibold">{{ route.meta.breadcrumb }}</h1>
    <div class="grid auto-rows-min gap-4 md:grid-cols-3">
      <div class="bg-muted/50 aspect-video rounded-xl" />
      <div class="bg-muted/50 aspect-video rounded-xl" />
      <div class="bg-muted/50 aspect-video rounded-xl" />
    </div>
    <div class="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min" />
  </div>
</template>
