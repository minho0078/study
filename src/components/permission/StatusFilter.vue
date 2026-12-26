<script setup lang="ts" generic="T extends string">
/** 목록 위에서 상태를 하나 골라 보는 버튼 */
const { label = '상태별로 보기' } = defineProps<{
  items: { value: T; label: string; count: number }[]
  label?: string
}>()
const selected = defineModel<T>({ required: true })
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap gap-1">
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      :aria-pressed="selected === item.value"
      class="text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground focus-visible:ring-ring/50 rounded-md px-3 py-1.5 text-sm whitespace-nowrap outline-none focus-visible:ring-3 aria-pressed:font-medium"
      @click="selected = item.value"
    >
      {{ item.label }}
      <span class="text-muted-foreground font-normal">{{ item.count }}</span>
    </button>
  </div>
</template>
