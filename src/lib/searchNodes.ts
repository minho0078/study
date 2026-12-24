import type { SearchNode } from '../api/search'

/**
 * 이름이나 설명에 검색어가 있는 항목과 그 상위 항목만 남기고, 펼쳐야 할 상위 항목을 함께 돌려줌
 * 대소문자는 구분하지 않고, 띄어 쓴 단어는 모두 있어야 함. 검색어가 없으면 전체
 */
export function filterTree(nodes: SearchNode[], keyword: string) {
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean)
  const expanded: string[] = []
  const visit = (list: SearchNode[]): SearchNode[] =>
    list.flatMap((node) => {
      const children = visit(node.children ?? [])
      if (children.length) expanded.push(node.id)
      const text = `${node.name}\n${node.description ?? ''}`.toLowerCase()
      // 찾은 항목은 하위 항목도 계속 펼쳐 볼 수 있게 모두 남김
      if (words.every((word) => text.includes(word))) return [node]
      return children.length ? [{ ...node, children }] : []
    })
  return { items: words.length ? visit(nodes) : nodes, expanded }
}

/** 최상위 항목부터 id 항목까지의 경로 (없으면 빈 배열) */
export function findNodePath(nodes: SearchNode[], id: string): SearchNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const path = findNodePath(node.children ?? [], id)
    if (path.length) return [node, ...path]
  }
  return []
}

/** 상위 항목이 함께 있는 id를 뺌 (상위 항목을 고르면 하위 항목도 포함되므로) */
export function removeNestedIds(nodes: SearchNode[], ids: string[]): string[] {
  const all = new Set(ids)
  return ids.filter(
    (id) =>
      !findNodePath(nodes, id)
        .slice(0, -1)
        .some((parent) => all.has(parent.id)),
  )
}
