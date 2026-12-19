import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import HomePage from '../views/HomePage.vue'

describe('HomePage', () => {
  it('renders properly', () => {
    expect(mount(HomePage).text()).toContain('You did it!')
  })
})
