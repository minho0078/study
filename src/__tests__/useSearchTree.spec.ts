import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { searchApi } from '@/api/search'
import { useSearchTree } from '@/composables/useSearchTree'

const children = vi.spyOn(searchApi, 'children')
const path = vi.spyOn(searchApi, 'path')

/** 지금까지 하위 항목을 조회한 parentId 목록 (최상위는 undefined) */
const requested = () => children.mock.calls.map(([, parentId]) => parentId)

let unmount = () => {}

async function setup(initialNode = '') {
  const keyword = ref('')
  const node = ref(initialNode)
  let tree!: ReturnType<typeof useSearchTree>
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = mount(
    defineComponent({
      setup() {
        tree = useSearchTree(keyword, node)
        return () => null
      },
    }),
    { global: { plugins: [[VueQueryPlugin, { queryClient }]] } },
  )
  unmount = () => wrapper.unmount()
  await flushPromises()
  await vi.waitFor(() => expect(tree.isPending.value).toBe(false))
  return { keyword, node, tree }
}

beforeEach(() => vi.clearAllMocks())
afterEach(() => unmount())

describe('useSearchTree', () => {
  it('처음에는 최상위 항목만 조회한다', async () => {
    const { tree } = await setup()
    expect(tree.roots.value.map((n) => n.id)).toEqual(['zone1', 'zone2'])
    expect(requested()).toEqual([undefined])
    expect(path).not.toHaveBeenCalled()
  })

  it('펼친 항목의 하위 항목만 한 번 조회한다', async () => {
    const { tree } = await setup()
    tree.load('zone1')
    await vi.waitFor(() => expect(tree.childrenOf(tree.roots.value[0]!)).toHaveLength(2))
    tree.load('zone1')
    await flushPromises()
    expect(requested()).toEqual([undefined, 'zone1'])
  })

  it('주소로 바로 열면 선택한 항목까지의 경로만 조회한다', async () => {
    const { tree } = await setup('zone1.platform1.commerce')
    expect(tree.selectedPath.value.map((n) => n.name)).toEqual(['zone1', 'platform1', 'commerce'])
    await vi.waitFor(() => expect(tree.rows.value.map((n) => n.name)).toEqual(['sales']))
    expect(path).toHaveBeenCalledTimes(1)
    expect(requested().sort()).toEqual(
      [undefined, 'zone1', 'zone1.platform1', 'zone1.platform1.commerce'].sort(),
    )
  })

  it('검색어가 바뀌면 최상위 항목부터 다시 조회한다', async () => {
    const { tree, keyword } = await setup()
    tree.load('zone1')
    await flushPromises()
    children.mockClear()
    keyword.value = 'orders'
    await flushPromises()
    expect(children.mock.calls).toEqual([['orders', undefined]])
  })

  it('조회에 실패하면 오류를 알리고 다시 시도할 수 있다', async () => {
    const { tree, node } = await setup()
    children.mockRejectedValueOnce(new Error('조회 실패'))
    node.value = 'zone1'
    await vi.waitFor(() => expect(tree.error.value?.message).toBe('조회 실패'))
    expect(tree.isError(tree.roots.value[0]!)).toBe(true)

    tree.retry()
    await vi.waitFor(() => expect(tree.rows.value).toHaveLength(2))
    expect(tree.error.value).toBeNull()
  })
})
