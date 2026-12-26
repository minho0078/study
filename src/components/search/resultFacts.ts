import { ChartNoAxesColumn, Globe, UserRound } from '@lucide/vue'
import type { Component } from 'vue'
import type { SearchNode } from '@/api/search'
import { inheritedValue } from '@/lib/exploreTree'
import type { SearchSortKey } from '@/lib/searchSort'

interface ResultFact {
  key: SearchSortKey
  label: string
  icon: Component
  value: (path: SearchNode[]) => string | undefined
}

/** 결과 항목마다 표시하는 정보. 넓은 목록에서는 맨 위 제목으로, 좁은 목록에서는 아이콘으로 구분 */
export const RESULT_FACTS: ResultFact[] = [
  { key: 'domain', label: '도메인', icon: Globe, value: (path) => inheritedValue(path, 'domain') },
  {
    key: 'owner',
    label: '소유자',
    icon: UserRound,
    value: (path) => inheritedValue(path, 'owner'),
  },
  {
    key: 'usage',
    label: '사용량',
    icon: ChartNoAxesColumn,
    value: (path) => {
      const usage = path.at(-1)?.usagePercentile
      // 0번째도 값이 있는 것이므로 '없음'과 구분
      return usage === undefined ? undefined : `${usage}번째 백분위수`
    },
  },
]

/** 넓은 목록에서 제목과 항목의 열을 맞추는 너비 */
export const RESULT_FACT_COLUMNS =
  '@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_6.5rem] @2xl:gap-x-4'
