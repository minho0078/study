import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import HomeView from '../views/HomeView.vue'

describe('HomeView', () => {
  it('renders properly', () => {
    expect(mount(HomeView).text()).toContain('You did it!')
  })
})
