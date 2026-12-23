<script setup lang="ts">
// GNB 메가메뉴 오른쪽에 표시하는 데이터 레이크 레이어 그림
// y: 윗면의 세로 위치, top · left · right: 윗면과 두 옆면의 색
const layers = [
  {
    name: 'Gold',
    description: '분석·서비스용 집계',
    y: 54,
    top: '#f0c552',
    left: '#cf9c1f',
    right: '#ad7f10',
  },
  {
    name: 'Silver',
    description: '정제·표준화한 데이터',
    y: 138,
    top: '#d3d7dc',
    left: '#a7aeb6',
    right: '#8a929b',
  },
  {
    name: 'Bronze',
    description: '수집한 원본 그대로',
    y: 222,
    top: '#c98a5b',
    left: '#a4663a',
    right: '#87502b',
  },
]

// 아래 레이어부터 그려야 위 레이어가 겹쳐 보임
const drawOrder = [...layers].reverse()
</script>

<template>
  <div class="flex items-stretch gap-6">
    <svg viewBox="0 0 240 296" class="h-56 shrink-0" aria-hidden="true">
      <g v-for="layer in drawOrder" :key="layer.name">
        <path :d="`M10 ${layer.y}v22l110 50v-22z`" :fill="layer.left" />
        <path :d="`M230 ${layer.y}v22l-110 50v-22z`" :fill="layer.right" />
        <path :d="`M120 ${layer.y - 50}l110 50-110 50L10 ${layer.y}z`" :fill="layer.top" />
      </g>
    </svg>
    <ul class="grid flex-1 grid-rows-3">
      <li v-for="layer in layers" :key="layer.name" class="flex flex-col justify-center">
        <span class="text-lg leading-tight font-semibold">{{ layer.name }}</span>
        <span class="text-muted-foreground text-sm break-keep">{{ layer.description }}</span>
      </li>
    </ul>
  </div>
</template>
