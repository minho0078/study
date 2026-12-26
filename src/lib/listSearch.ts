/**
 * 받아 온 목록을 검색어로 거름. toText는 한 항목에서 찾을 글자를 모두 돌려줌
 * 대소문자는 구분하지 않고, 띄어 쓴 단어는 모두 있어야 함. 검색어가 없으면 전체
 */
// TODO: 목록 API가 페이지별 조회를 지원하면 서버에서 검색
export function searchList<T>(
  items: T[],
  keyword: string,
  toText: (item: T) => (string | undefined)[],
) {
  // 화면에 보이는 경로(a / b)를 그대로 붙여 넣어도 찾을 수 있게 따로 떨어진 /는 무시
  const words = keyword
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word && word !== '/')
  if (!words.length) return items
  return items.filter((item) => {
    const text = toText(item).join('\n').toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
