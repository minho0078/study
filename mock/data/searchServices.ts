import type { SearchNode } from '../../src/api/search.ts'

// 에스테이트 탐색의 erp-mssql, lake-trino 서비스 (portal-* 서비스는 searchTree.ts에 있음)
// 필터·정렬·페이지·긴 이름·빈 값을 시험할 수 있도록 값이 있는 항목과 없는 항목을 섞어 둠

type Extra = Omit<Partial<SearchNode>, 'id' | 'name' | 'type' | 'children'>
type Draft = Omit<SearchNode, 'id' | 'children'> & { children?: Draft[] }
/** 열: 이름, 설명, 사용량 백분위수(없으면 정보 없음), 그 밖의 정보 */
type ColumnRow = [name: string, description: string, usagePercentile?: number, extra?: Extra]

const table = (name: string, extra: Extra, columns: ColumnRow[] = []): Draft => ({
  name,
  type: 'Table',
  ...extra,
  children: columns.map(([column, description, usagePercentile, more]) => ({
    name: column,
    type: 'Column',
    description,
    usagePercentile,
    ...more,
  })),
})
const schema = (name: string, extra: Extra, children: Draft[] = []): Draft => ({
  name,
  type: 'Schema',
  ...extra,
  children,
})
const database = (name: string, extra: Extra, children: Draft[] = []): Draft => ({
  name,
  type: 'Database',
  ...extra,
  children,
})

/** 서비스부터의 전체 경로를 id로 붙임. 하위 항목이 없으면 children을 두지 않음 */
function withIds({ children, ...node }: Draft, parentId = ''): SearchNode {
  const id = parentId ? `${parentId}.${node.name}` : node.name
  return {
    ...node,
    id,
    ...(children?.length && { children: children.map((child) => withIds(child, id)) }),
  }
}

export const erpService = withIds({
  name: 'erp-mssql',
  type: 'Service',
  description: '사내 업무 시스템 데이터',
  children: [
    database('finance', { description: '재무', domain: '도메인2', owner: '재무팀' }, [
      schema('ledger', { description: '회계 장부', product: '재무 결산', tier: 'Tier1' }, [
        table(
          'journal_entries',
          {
            description: '분개 내역',
            tags: ['핵심 지표'],
            certification: 'Gold',
            usagePercentile: 97,
          },
          [
            ['entry_id', '분개 번호', 93, { tags: ['식별자'] }],
            ['account_code', '계정 과목 코드', 90],
            ['amount', '금액', 96],
            ['posted_at', '전기 일시', 84],
          ],
        ),
        table(
          'accounts',
          { description: '계정 과목', certification: 'Gold', usagePercentile: 86 },
          [
            ['account_id', '계정 번호', 79, { tags: ['식별자'] }],
            ['account_name', '계정 이름', 77],
          ],
        ),
        table(
          'monthly_closing',
          {
            description: '월 마감 결과',
            tags: ['핵심 지표', '월간'],
            certification: 'Silver',
            usagePercentile: 91,
          },
          [
            ['closing_month', '마감 월', 88],
            ['closed_by', '마감 담당자', 35, { tags: ['개인정보'] }],
            ['is_closed', '마감 여부', 72],
          ],
        ),
      ]),
      schema('budget', { description: '예산', owner: '경영기획팀', tier: 'Tier2' }, [
        table('budget_plans', { description: '부서별 예산 계획', usagePercentile: 58 }, [
          ['plan_id', '계획 번호', 41, { tags: ['식별자'] }],
          ['department', '부서', 52],
          ['planned_amount', '계획 금액', 60],
        ]),
        table(
          'budget_usage',
          { description: '예산 집행 내역', certification: 'Bronze', usagePercentile: 64 },
          [
            ['used_amount', '집행 금액', 62],
            ['used_at', '집행 일자', 44],
          ],
        ),
      ]),
    ]),
    database('hr', { description: '인사', owner: '인사팀' }, [
      schema('employee', { description: '임직원', tags: ['개인정보'], tier: 'Tier2' }, [
        table(
          'employees',
          {
            description: '임직원 기본 정보',
            tags: ['접근 제한'],
            certification: 'Gold',
            usagePercentile: 83,
          },
          [
            ['employee_no', '사번', 82, { tags: ['식별자'] }],
            ['full_name', '이름', 80],
            ['email', '이메일', 75],
            ['phone', '전화번호', 28],
            ['hired_at', '입사일', 47],
          ],
        ),
        table('departments', { description: '부서', usagePercentile: 69 }, [
          ['department_id', '부서 번호', 66, { tags: ['식별자'] }],
          ['department_name', '부서 이름', 67],
        ]),
        table('attendance', { description: '근태 기록', usagePercentile: 55 }, [
          ['work_date', '근무일', 53],
          ['check_in', '출근 시각', 50],
          ['check_out', '퇴근 시각', 48],
        ]),
      ]),
      // 테이블이 없는 스키마
      schema('recruit', { description: '채용 (준비 중)' }),
    ]),
  ],
})

export const lakeService = withIds({
  name: 'lake-trino',
  type: 'Service',
  description: '데이터 레이크',
  children: [
    database('logs', { description: '수집한 원본 로그', owner: '데이터플랫폼팀', tier: 'Tier3' }, [
      schema('web', { description: '웹 로그', domain: '도메인1' }, [
        table('page_views', { description: '페이지 조회 로그', usagePercentile: 94 }, [
          ['view_id', '조회 번호', 40, { tags: ['식별자'] }],
          ['page_url', '페이지 주소', 87],
          ['visitor_id', '방문자 번호', 85, { tags: ['식별자', '개인정보'] }],
          ['viewed_at', '조회 일시', 89],
        ]),
        table('search_keywords', { description: '검색어 로그', usagePercentile: 61 }, [
          ['keyword', '검색어', 59],
          ['result_count', '검색 결과 수', 33],
        ]),
        table('error_logs', { description: '화면 오류 로그', usagePercentile: 18 }, [
          ['error_code', '오류 코드', 17],
          ['stack_trace', '오류 상세', 6],
        ]),
      ]),
      schema('app', { description: '앱 로그', domain: '도메인1' }, [
        table('app_installs', { description: '앱 설치 로그', usagePercentile: 43 }, [
          ['device_id', '기기 번호', 39, { tags: ['식별자', '개인정보'] }],
          ['os_version', '운영체제 버전', 24],
          ['installed_at', '설치 일시', 37],
        ]),
        table('app_crashes', { description: '앱 비정상 종료 로그', usagePercentile: 26 }, [
          ['crash_id', '종료 번호', 12, { tags: ['식별자'] }],
          ['app_version', '앱 버전', 25],
        ]),
        // 사용량 정보가 없는 테이블
        table('push_tokens', { description: '푸시 토큰', tags: ['접근 제한'] }, [
          ['token', '토큰 값', undefined, { tags: ['개인정보'] }],
          ['expired_at', '만료 일시'],
        ]),
      ]),
    ]),
    database('mart', { description: '분석용 집계', product: '경영 대시보드' }, [
      schema('daily', { description: '일별 집계', owner: '매출분석팀', tags: ['일간'] }, [
        table(
          'daily_active_users',
          {
            description: '일별 활성 사용자',
            domain: '도메인1',
            tier: 'Tier1',
            certification: 'Gold',
            usagePercentile: 99,
          },
          [
            ['base_date', '기준일', 98],
            ['user_count', '사용자 수', 99],
          ],
        ),
        table(
          'daily_revenue',
          {
            description: '일별 매출',
            domain: '도메인2',
            tier: 'Tier1',
            certification: 'Gold',
            usagePercentile: 100,
          },
          [
            ['revenue_date', '매출일', 95],
            ['revenue_amount', '매출액', 100],
            ['refund_amount', '환불액', 70],
          ],
        ),
        table(
          'daily_inventory',
          { description: '일별 재고', certification: 'Bronze', usagePercentile: 46 },
          [
            ['stock_date', '재고 기준일', 42],
            ['stock_count', '재고 수량', 45],
          ],
        ),
      ]),
      schema('monthly', { description: '월별 집계', owner: '경영기획팀', tags: ['월간'] }, [
        table(
          'monthly_kpi',
          {
            description: '월별 핵심 성과 지표',
            tags: ['핵심 지표'],
            tier: 'Tier1',
            certification: 'Silver',
            usagePercentile: 92,
          },
          [
            ['kpi_month', '기준 월', 78],
            ['kpi_name', '지표 이름', 76],
            ['kpi_value', '지표 값', 91],
          ],
        ),
        // 긴 이름과 설명이 화면에서 잘리지 않는지 확인하는 테이블
        table(
          'monthly_customer_retention_by_signup_channel_and_region',
          {
            description:
              '가입 경로와 지역별로 나눈 월별 고객 유지율. 매월 1일 새벽에 지난달 기록을 모아 다시 계산하며, 가입한 지 12개월이 지난 고객은 하나로 합쳐서 집계함',
            owner: '고객분석팀',
            usagePercentile: 51,
          },
          [
            ['signup_channel', '가입 경로', 36],
            ['region', '지역', 34],
            ['retention_rate', '유지율', 49],
          ],
        ),
      ]),
      // 설명·도메인·소유자·태그가 모두 없는 데이터
      schema('sandbox', {}, [table('tmp_result', {}, [['col1', '']]), table('tmp_backup', {})]),
    ]),
  ],
})
