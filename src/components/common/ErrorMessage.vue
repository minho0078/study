<script setup lang="ts">
/** API 호출 실패 안내. 안내 문구 아래 줄에 서버가 보낸 오류 내용을 표시 */
defineProps<{ title: string; error: Error }>()
</script>

<template>
  <!-- 줄바꿈을 막는 표 안에서도 긴 오류 내용이 줄바꿈되게 함 -->
  <div role="alert" class="text-destructive space-y-1 text-sm wrap-anywhere whitespace-normal">
    <p>{{ title }}</p>
    <p class="text-xs">{{ error.message }}</p>
  </div>
</template>
