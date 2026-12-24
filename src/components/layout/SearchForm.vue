<script setup lang="ts">
import { Search } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { domainApi } from '@/api/domains'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NO_DOMAIN } from '@/lib/exploreTree'
import { useDomainStore } from '@/stores/domain'
import DomainSelect from './DomainSelect.vue'
import { useSearchShortcut } from './utils'

// 검색어를 입력하면 SearchPage(/search?q=검색어)로 이동하는 검색창. 메인 본문과 GNB에서 같이 사용
const props = withDefaults(
  defineProps<{
    /** 처음에 채워 둘 검색어 */
    keyword?: string
    /** 좁은 화면에서도 한 줄로 표시 (검색 버튼은 숨기고 Enter로 검색) */
    compact?: boolean
  }>(),
  { keyword: '' },
)

const router = useRouter()
const domain = useDomainStore()
// 거의 바뀌지 않으므로 화면을 옮길 때마다 다시 조회하지 않음
const { data: domainNames } = useQuery({
  queryKey: ['domains'],
  queryFn: domainApi.list,
  staleTime: Infinity,
})
const domains = computed(() => [NO_DOMAIN, ...(domainNames.value ?? [])])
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
  // 메인에서는 검색어가 없으면 전체 데이터를 보여 주고, GNB에서는 이동하지 않음
  if (!q && props.compact) return
  router.push({ name: 'search', query: q ? { q } : {} })
}
</script>

<template>
  <form
    role="search"
    class="flex w-full max-w-180 gap-2"
    :class="!compact && 'flex-wrap'"
    @submit.prevent="submit"
  >
    <!-- 고른 도메인의 이름 길이에 따라 검색창 크기가 바뀌지 않도록 너비를 고정.
         compact가 아니면 좁은 화면에서 윗줄에 표시 -->
    <DomainSelect
      v-model="domain.selected"
      :domains="domains"
      class="h-11 rounded-md shadow-xs"
      :class="compact ? 'w-34 sm:w-46' : 'w-full sm:w-46'"
    />
    <div class="relative min-w-0 flex-1">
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
    <Button type="submit" class="h-11 px-5" :class="compact && 'max-sm:hidden'">검색</Button>
  </form>
</template>
