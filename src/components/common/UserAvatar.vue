<script setup lang="ts">
import { computed } from 'vue'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const props = defineProps<{
  name: string
  src?: string
}>()

// 이미지가 없거나 로드 실패 시 이름 앞 두 글자(영문은 이니셜)를 표시
const initials = computed(() => {
  const words = props.name.trim().split(/\s+/)
  if (words.length > 1)
    return words
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  return props.name.slice(0, 2).toUpperCase()
})
</script>

<template>
  <Avatar class="h-8 w-8 rounded-lg after:rounded-lg">
    <AvatarImage v-if="src" :src="src" :alt="name" />
    <AvatarFallback class="rounded-lg">{{ initials }}</AvatarFallback>
  </Avatar>
</template>
