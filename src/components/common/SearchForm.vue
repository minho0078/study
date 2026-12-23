<script setup lang="ts">
import { Search } from '@lucide/vue'
import { ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSearchShortcut } from './utils'

// 검색어를 입력하면 SearchPage(/search?q=검색어)로 이동하는 검색창
const props = withDefaults(
  defineProps<{
    /** 처음에 채워 둘 검색어 */
    keyword?: string
  }>(),
  { keyword: '' },
)

const router = useRouter()
const input = ref(props.keyword)
const field = useTemplateRef('field')

useSearchShortcut(() => field.value?.$el)

// 뒤로 가기 등으로 검색어가 바뀌면 입력창도 맞춤
watch(
  () => props.keyword,
  (keyword) => {
    input.value = keyword
  },
)

function submit() {
  const q = input.value.trim()
  if (!q) return
  router.push({ name: 'search', query: { q } })
}
</script>

<template>
  <form role="search" class="flex w-full gap-2" @submit.prevent="submit">
    <div class="relative flex-1">
      <Search
        class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <Input
        ref="field"
        v-model="input"
        type="search"
        aria-label="검색어"
        placeholder="검색어를 입력하세요"
        class="h-11 pl-9"
      />
    </div>
    <Button type="submit" class="h-11 px-5">검색</Button>
  </form>
</template>
