import { computed, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue'

/** 목록 한 페이지에 보여 줄 개수 */
export const PAGE_SIZE = 10

/**
 * 받아 온 목록을 페이지로 나눔. page를 넘기면 그 값을 현재 페이지로 사용 (예: 주소의 ?page=)
 * 목록이 줄거나 잘못된 페이지를 받으면 있는 페이지로 맞춤
 */
// TODO: 목록 API가 페이지별 조회를 지원하면 필터·정렬과 함께 서버에서 처리
export function usePagination<T>(rows: MaybeRefOrGetter<readonly T[]>, page: Ref<number> = ref(1)) {
  const pageCount = computed(() => Math.max(1, Math.ceil(toValue(rows).length / PAGE_SIZE)))
  const currentPage = computed({
    get: () => Math.min(Math.max(1, Math.trunc(page.value) || 1), pageCount.value),
    set: (value) => (page.value = value),
  })
  const pagedRows = computed(() =>
    toValue(rows).slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE),
  )
  return { page: currentPage, pagedRows }
}
