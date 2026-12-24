/** 트리 항목 이름 옆에 붙이는 상태 배지 */
export interface TreeItemStatus {
  label: string
  class: string
  /** 새로 선택할 수 없음 (이미 선택된 항목을 해제하는 것은 가능) */
  disabled: boolean
}

/** 표 정렬 방향 (aria-sort 값) */
export type SortDirection = 'ascending' | 'descending'
