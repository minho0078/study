<script setup lang="ts">
import { ArrowUpDown, ChevronDown } from '@lucide/vue'
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { parseSearchSort, SEARCH_SORTS, type SearchSort } from '@/lib/searchSort'

// 탐색 결과의 정렬 방법을 고르는 메뉴
const model = defineModel<SearchSort>({ required: true })

const label = computed(() => SEARCH_SORTS.find(({ value }) => value === model.value)!.label)
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="sm" :aria-label="`정렬: ${label}`">
        <ArrowUpDown />
        {{ label }}
        <ChevronDown />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="min-w-40">
      <DropdownMenuRadioGroup
        :model-value="model"
        @update:model-value="(value) => (model = parseSearchSort(String(value)))"
      >
        <DropdownMenuRadioItem v-for="{ value, label } in SEARCH_SORTS" :key="value" :value="value">
          {{ label }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
