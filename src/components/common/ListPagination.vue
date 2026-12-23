<script setup lang="ts">
import { ChevronLeft, ChevronRight, Ellipsis } from '@lucide/vue'
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
import { Button } from '@/components/ui/button'
import { PAGE_SIZE } from '@/composables/usePagination'

/** 목록 아래의 페이지 이동. 한 페이지에 다 보이면 표시하지 않음. inset은 좌우 여백이 넓은 표(pl-6)에 맞춤 */
defineProps<{ total: number; inset?: boolean }>()
const page = defineModel<number>('page', { required: true })
</script>

<template>
  <div
    v-if="total > PAGE_SIZE"
    class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-2 py-3"
  >
    <p class="text-muted-foreground text-sm" :class="inset && 'pl-4'">
      총 {{ total }}건 중 {{ (page - 1) * PAGE_SIZE + 1 }}–{{ Math.min(page * PAGE_SIZE, total) }}
    </p>
    <PaginationRoot
      v-model:page="page"
      :total="total"
      :items-per-page="PAGE_SIZE"
      :sibling-count="1"
      show-edges
      aria-label="페이지 이동"
      class="ml-auto"
      :class="inset && 'sm:pr-2'"
    >
      <PaginationList v-slot="{ items }" class="flex items-center gap-1">
        <PaginationPrev as-child>
          <Button variant="ghost" size="icon-sm" aria-label="이전 페이지"><ChevronLeft /></Button>
        </PaginationPrev>
        <template v-for="(item, index) in items" :key="index">
          <PaginationListItem v-if="item.type === 'page'" :value="item.value" as-child>
            <Button
              :variant="item.value === page ? 'outline' : 'ghost'"
              size="icon-sm"
              :aria-label="`${item.value}페이지`"
            >
              {{ item.value }}
            </Button>
          </PaginationListItem>
          <PaginationEllipsis
            v-else
            :index="index"
            class="text-muted-foreground flex size-8 items-center justify-center"
          >
            <Ellipsis class="size-4" aria-hidden="true" />
          </PaginationEllipsis>
        </template>
        <PaginationNext as-child>
          <Button variant="ghost" size="icon-sm" aria-label="다음 페이지"><ChevronRight /></Button>
        </PaginationNext>
      </PaginationList>
    </PaginationRoot>
  </div>
</template>
