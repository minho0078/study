<script setup lang="ts">
// /api/test 호출 예제 페이지 (vue-query)
import { useQuery } from '@tanstack/vue-query'
import { testApi } from '@/api/test'
import { Button } from '@/components/ui/button'

// 화면에 들어오면 자동으로 호출된다. 다시 부를 때는 refetch 사용
const { data, error, isFetching, refetch } = useQuery({
  queryKey: ['test'],
  queryFn: testApi.get,
})
</script>

<template>
  <section class="space-y-4 p-4">
    <h1 class="text-2xl font-semibold">API 호출 테스트</h1>

    <Button :disabled="isFetching" @click="refetch()">
      {{ isFetching ? '호출 중…' : '/api/test 다시 호출' }}
    </Button>

    <p v-if="error" class="text-sm text-destructive">{{ error.message }}</p>
    <pre v-else-if="data !== undefined" class="rounded-md border p-4 text-sm">{{ data }}</pre>
  </section>
</template>
