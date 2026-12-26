import type { SearchNode } from '@/api/search'

/** 데이터 자산 유형. '데이터 자산들' 필터의 항목이며 주소의 ?type= 값으로 사용 */
export const ASSET_TYPES = ['Database', 'Schema', 'Table', 'Column'] as const
export type AssetType = (typeof ASSET_TYPES)[number]

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  Database: '데이터베이스',
  Schema: '스키마',
  Table: '테이블',
  Column: '열',
}

/** 데이터 유형(SearchNode.type)별 이름 */
export const NODE_TYPE_LABELS: Record<string, string> = {
  Category: '분류',
  ServiceType: '서비스 유형',
  Service: '서비스',
  ...ASSET_TYPE_LABELS,
}

/** 트리에서는 유형별로 묶어 보여 주고, 본문 목록에는 유형을 고르지 않았을 때 표시하는 자산 */
export const GROUPED_TYPES = ['Table', 'Column'] as const
type GroupedType = (typeof GROUPED_TYPES)[number]
const isGrouped = (type: string): type is GroupedType =>
  (GROUPED_TYPES as readonly string[]).includes(type)

/** 주소의 ?type= 값(쉼표로 구분)에서 아는 유형만 정해진 순서로 돌려줌 */
export function parseAssetTypes(value: string): AssetType[] {
  const values = value.split(',')
  return ASSET_TYPES.filter((type) => values.includes(type))
}

/** 하위 항목 전체를 최상위 항목부터의 경로로 돌려줌 (parents는 nodes의 상위 경로) */
export function descendantPaths(nodes: SearchNode[], parents: SearchNode[] = []): SearchNode[][] {
  return nodes.flatMap((node) => {
    const path = [...parents, node]
    return [path, ...descendantPaths(node.children ?? [], path)]
  })
}

/** 화면에 표시하는 상위 항목. 분류(데이터베이스)와 서비스 유형(mssql, trino)은 빼고 서비스부터 */
export const shownParents = (path: SearchNode[]) =>
  path.slice(0, -1).filter(({ type }) => !['Category', 'ServiceType'].includes(type))

/** 따로 지정하지 않은 정보는 가장 가까운 상위 항목의 값을 따름 */
export const inheritedValue = (
  path: SearchNode[],
  key: 'domain' | 'owner' | 'product' | 'tier' | 'certification',
) =>
  path
    .map((node) => node[key])
    .filter(Boolean)
    .at(-1)

/** 도메인이 지정되지 않은 데이터를 고르는 도메인 항목 */
export const NO_DOMAIN = '도메인 없음'

/** 고른 도메인에 속하는 항목인지 여부 (고른 도메인이 없으면 모든 도메인) */
export const matchesDomains = (path: SearchNode[], domains: string[]) =>
  !domains.length || domains.includes(inheritedValue(path, 'domain') ?? NO_DOMAIN)

export interface ExploreTree {
  items: SearchNode[]
  /** 트리 항목 id별 하위 테이블과 열의 수 */
  counts: Map<string, number>
  /** 유형 묶음 항목의 id로 찾는 상위 항목과 유형 */
  groups: Map<string, { parent: SearchNode; type: GroupedType }>
}

const groupId = (parentId: string, type: GroupedType) => `${parentId}::${type}`

/**
 * 테이블이 있는 항목의 하위를 '테이블들'·'열들' 묶음으로 바꾼 탐색용 트리
 * 테이블과 열은 탐색 조건에 맞는 것(matches)만 셈
 */
export function buildExploreTree(
  nodes: SearchNode[],
  matches: (path: SearchNode[]) => boolean = () => true,
): ExploreTree {
  const counts: ExploreTree['counts'] = new Map()
  const groups: ExploreTree['groups'] = new Map()

  const visit = (node: SearchNode, parents: SearchNode[]): SearchNode => {
    const nodePath = [...parents, node]
    const children = node.children ?? []
    const items = children
      .filter((child) => !isGrouped(child.type))
      .map((child) => visit(child, nodePath))
    const assets = descendantPaths(
      children.filter((child) => isGrouped(child.type)),
      nodePath,
    ).filter(matches)

    for (const type of GROUPED_TYPES) {
      const count = assets.filter((path) => path.at(-1)!.type === type).length
      if (!count) continue
      const id = groupId(node.id, type)
      counts.set(id, count)
      groups.set(id, { parent: node, type })
      items.push({ id, name: `${ASSET_TYPE_LABELS[type]}들`, type })
    }

    counts.set(
      node.id,
      items.reduce((sum, item) => sum + (counts.get(item.id) ?? 0), 0),
    )
    return { ...node, children: items.length ? items : undefined }
  }

  return { items: nodes.map((node) => visit(node, [])), counts, groups }
}

/** 선택한 위치와 유형에 해당하는 탐색용 트리 항목의 id */
export function exploreNodeId(
  path: SearchNode[],
  types: AssetType[],
  groups: ExploreTree['groups'],
): string {
  // 테이블이나 열을 보고 있으면 그 항목이 들어 있는 묶음을 표시
  const index = path.findIndex((node) => isGrouped(node.type))
  const parent = index < 0 ? path.at(-1) : path[index - 1]
  if (!parent) return ''
  const type = index < 0 ? (types.length === 1 ? types[0]! : '') : path.at(-1)!.type
  const id = isGrouped(type) ? groupId(parent.id, type) : ''
  return groups.has(id) ? id : parent.id
}

/**
 * 탐색 화면에서 이 데이터를 보여 주는 주소의 조건
 * 테이블과 열은 바로 위 항목의 목록에서 선택한 상태로, 나머지는 그 위치의 목록으로 엶
 */
export function exploreTargetQuery({
  id,
  path,
  type,
}: {
  id: string
  path: string[]
  type: string
}) {
  const name = path.at(-1) ?? ''
  if (!isGrouped(type) || path.length < 2 || !id.endsWith(`.${name}`)) return { node: id }
  // 이름에 점이 있을 수 있어 마지막 점이 아니라 이름 길이로 자름
  return { node: id.slice(0, -(name.length + 1)), asset: id }
}
