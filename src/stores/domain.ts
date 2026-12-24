import { ref } from 'vue'
import { defineStore } from 'pinia'

/** 검색할 도메인. GNB와 메인 본문의 검색창이 같은 선택을 공유 (도메인 목록은 domainApi로 조회) */
export const useDomainStore = defineStore('domain', () => {
  /** 고른 도메인. 빈 배열이면 모든 도메인 */
  const selected = ref<string[]>([])

  return { selected }
})
