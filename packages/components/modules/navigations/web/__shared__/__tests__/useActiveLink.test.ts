import { renderHook } from '@baseapp-frontend/test'

import { usePathname } from 'next/navigation'
import { type Mock, vi } from 'vitest'

import { useActiveLink } from '../useActiveLink'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

const isActive = (pathname: string, path?: string, deep?: boolean) => {
  ;(usePathname as Mock).mockReturnValue(pathname)
  return renderHook(() => useActiveLink(path, deep)).result.current
}

describe('useActiveLink', () => {
  describe('item without children', () => {
    it.each([
      ['its own page', '/messages', '/messages', true],
      ['a page under it', '/messages/abc', '/messages', true],
      ['a page that only shares the start of the name', '/messages-archive', '/messages', false],
      ['a page that has the path further in', '/profile/messages', '/messages', false],
      ['the home page', '/', '/', true],
      ['another page, for the home item', '/messages', '/', false],
    ])('on %s', (_, pathname, path, expected) => {
      expect(isActive(pathname, path, false)).toBe(expected)
    })
  })

  it('keeps matching any page that contains the path for an item with children', () => {
    expect(isActive('/error/child1', '/error', true)).toBe(true)
    expect(isActive('/errors', '/error', true)).toBe(true)
    expect(isActive('/messages', '/error', true)).toBe(false)
  })

  it('is not active without a path', () => {
    expect(isActive('/messages', undefined, false)).toBe(false)
  })
})
