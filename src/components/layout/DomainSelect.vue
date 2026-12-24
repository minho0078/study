<script setup lang="ts">
import { Check, ChevronDown, Globe } from '@lucide/vue'
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

defineOptions({ inheritAttrs: false })

// 도메인을 여러 개 고르는 콤보박스
const props = defineProps<{ domains: string[] }>()

/** 고른 도메인. 빈 배열이면 모든 도메인 */
const model = defineModel<string[]>({ required: true })

const firstName = computed(() => model.value[0] ?? '모든 도메인')
const restCount = computed(() => Math.max(0, model.value.length - 1))
const fullLabel = computed(() => model.value.join(', ') || '모든 도메인')

const options = computed(() => [
  { label: '모든 도메인', checked: !model.value.length, toggle: () => (model.value = []) },
  ...props.domains.map((domain) => ({
    label: domain,
    checked: model.value.includes(domain),
    toggle: () => toggle(domain),
  })),
])

function toggle(domain: string) {
  const next = props.domains.filter((item) => model.value.includes(item) !== (item === domain))
  // 하나씩 모두 고르면 모든 도메인과 같으므로 모든 도메인으로 바꿈
  model.value = next.length === props.domains.length ? [] : next
}
</script>

<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <Button
        variant="outline"
        class="h-10 rounded-lg px-3 font-normal shadow-none"
        :aria-label="`도메인 선택: ${fullLabel}`"
        :title="fullLabel"
        v-bind="$attrs"
      >
        <Globe class="text-muted-foreground" />
        <!-- 이름이 길면 이름만 줄이고, 몇 개를 골랐는지는 항상 보이게 함 -->
        <span class="min-w-0 truncate">{{ firstName }}</span>
        <span v-if="restCount" class="shrink-0">{{ ` 외 ${restCount}개` }}</span>
        <ChevronDown class="ml-auto opacity-60" />
      </Button>
    </DropdownMenuTrigger>
    <!-- 긴 이름도 구분할 수 있도록 버튼보다 넓어지고, 그래도 길면 줄을 바꿈 -->
    <DropdownMenuContent
      align="start"
      class="w-auto max-w-[min(20rem,calc(100vw-2rem))] min-w-(--reka-dropdown-menu-trigger-width)"
    >
      <!-- 여러 개를 고를 수 있도록 선택해도 메뉴를 닫지 않음 -->
      <DropdownMenuCheckboxItem
        v-for="option in options"
        :key="option.label"
        :model-value="option.checked"
        class="pr-2"
        @update:model-value="option.toggle()"
        @select.prevent
      >
        <!-- 오른쪽 체크 표시 대신 왼쪽에 체크박스를 표시 -->
        <template #indicator-icon><span /></template>
        <span
          class="flex size-4 shrink-0 items-center justify-center rounded-[4px] border"
          :class="option.checked ? 'bg-primary border-primary' : 'border-input'"
        >
          <!-- 포커스된 메뉴 항목이 안쪽 요소의 색을 모두 바꾸므로 아이콘의 선까지 색을 지정 -->
          <Check
            v-if="option.checked"
            class="text-primary-foreground! *:text-primary-foreground! size-3"
          />
        </span>
        <span class="min-w-0 wrap-anywhere">{{ option.label }}</span>
      </DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
