<script setup lang="ts" generic="T extends string">
import { ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// 탐색 조건 하나를 여러 개 고르는 메뉴 (예: 데이터 자산들, 소유자들)
const props = defineProps<{
  label: string
  /** 고를 수 있는 값과 그 값에 해당하는 데이터 수 */
  options: { value: T; label: string; count: number }[]
}>()

const model = defineModel<T[]>({ required: true })

function toggle(value: T) {
  model.value = props.options
    .map((option) => option.value)
    .filter((item) => model.value.includes(item) !== (item === value))
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="sm">
        {{ label }}<template v-if="model.length">: ({{ model.length }})</template>
        <ChevronDown />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" class="w-auto max-w-[min(20rem,calc(100vw-2rem))] min-w-48">
      <!-- 여러 개를 고를 수 있도록 선택해도 메뉴를 닫지 않음 -->
      <DropdownMenuCheckboxItem
        v-for="option in options"
        :key="option.value"
        :model-value="model.includes(option.value)"
        @update:model-value="toggle(option.value)"
        @select.prevent
      >
        <span class="min-w-0 wrap-anywhere">{{ option.label }}</span>
        <span class="text-muted-foreground ml-auto text-xs tabular-nums">
          {{ option.count.toLocaleString() }}
        </span>
      </DropdownMenuCheckboxItem>
      <p v-if="!options.length" class="text-muted-foreground px-2 py-1.5 text-sm">
        선택할 항목이 없습니다.
      </p>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
