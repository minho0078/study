<script setup lang="ts">
import { SearchForm } from '@/components/layout'
</script>

<template>
  <!-- 화면 한가운데보다 살짝 위에 보이도록 아래쪽에 여백을 둠 -->
  <section class="flex flex-1 flex-col items-center justify-center gap-6 pb-[14svh]">
    <h1 class="text-2xl font-semibold">무엇을 찾고 계신가요?</h1>
    <SearchForm />
  </section>
</template>
