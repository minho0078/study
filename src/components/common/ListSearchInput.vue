<script setup lang="ts">
import { Search } from '@lucide/vue'
import { Input } from '@/components/ui/input'

/** 목록 위의 검색창. 입력하는 대로 목록을 거르는 데 사용 */
defineProps<{ label: string; placeholder: string }>()
const keyword = defineModel<string>({ required: true })
</script>

<template>
  <div class="relative">
    <Search
      class="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
      aria-hidden="true"
    />
    <!-- v-model은 한글을 조합하는 동안 바뀌지 않아 마지막 글자가 늦게 반영되므로 input 이벤트를 사용 -->
    <Input
      :model-value="keyword"
      type="search"
      :aria-label="label"
      :placeholder="placeholder"
      class="pl-8"
      @input="keyword = ($event.target as HTMLInputElement).value"
    />
  </div>
</template>
