<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { SearchForm } from '@/components/common'

const route = useRoute()

// 검색어는 URL(?q=)을 기준으로 사용 → 새로고침·뒤로 가기·주소 공유 시에도 유지됨
const keyword = computed(() => {
  const { q } = route.query
  return ((Array.isArray(q) ? q[0] : q) ?? '').trim()
})
</script>

<template>
  <section class="mx-auto w-full max-w-3xl space-y-6">
    <SearchForm :keyword="keyword" />

    <template v-if="keyword">
      <h1 class="text-xl font-semibold break-words">‘{{ keyword }}’ 검색 결과</h1>
      <!-- TODO: 검색 API가 준비되면 useQuery로 조회해 결과 목록 표시 -->
      <p class="text-muted-foreground text-sm">아직 검색 API가 연결되지 않았습니다.</p>
    </template>
    <template v-else>
      <h1 class="text-xl font-semibold">검색</h1>
      <p class="text-muted-foreground text-sm">검색어를 입력해 주세요.</p>
    </template>
  </section>
</template>
