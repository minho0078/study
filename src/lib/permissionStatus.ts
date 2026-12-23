import type { GrantedPermission } from '@/api/grantedPermissions'
import type { PermissionStatus } from '@/api/permissionRequests'

/** 상태 배지의 글자와 색 */
export interface StatusBadge {
  label: string
  class: string
}

/** 신청한 내역의 상태 */
export const requestStatus: Record<PermissionStatus, StatusBadge> = {
  pending: { label: '검토 중', class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  active: { label: '승인', class: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  reject: { label: '반려', class: 'bg-destructive/10 text-destructive' },
}

/** 만료가 이만큼 남으면 남은 날짜를 표시 */
const EXPIRING_DAYS = 30

/** 오늘(사용자 PC 시간 기준)부터 날짜까지 남은 일수. 지났으면 음수 */
export function daysUntil(date: string) {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((new Date(year, month - 1, day).getTime() - today.getTime()) / 86_400_000)
}

interface GrantedStatus extends StatusBadge {
  order: number
  expired: boolean
}

/** 보유한 권한의 상태. order는 상태로 정렬할 때의 순서 (먼저 확인해야 하는 상태부터) */
export function getGrantedStatus({ startDate, endDate }: GrantedPermission): GrantedStatus {
  const days = daysUntil(endDate)
  if (days < 0)
    return {
      order: 0,
      expired: true,
      label: '만료',
      class: 'bg-foreground/10 text-muted-foreground',
    }
  if (daysUntil(startDate) > 0)
    return {
      order: 3,
      expired: false,
      label: '사용 예정',
      class: 'bg-foreground/10 text-foreground',
    }
  if (days <= EXPIRING_DAYS) {
    return {
      order: 1,
      expired: false,
      label: days ? `${days}일 남음` : '오늘 만료',
      class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    }
  }
  return {
    order: 2,
    expired: false,
    label: '사용 중',
    class: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  }
}
