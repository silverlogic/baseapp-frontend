import { buildProfileShareUrl } from '../index'

describe('buildProfileShareUrl', () => {
  it('joins the base and the profile path', () => {
    expect(buildProfileShareUrl('https://app.example.com', '/zoe.harris')).toBe(
      'https://app.example.com/zoe.harris',
    )
  })

  it('tolerates a trailing slash on the base and a missing leading slash on the path', () => {
    expect(buildProfileShareUrl('https://app.example.com/', 'zoe.harris')).toBe(
      'https://app.example.com/zoe.harris',
    )
    expect(buildProfileShareUrl('https://app.example.com///', '/zoe.harris')).toBe(
      'https://app.example.com/zoe.harris',
    )
  })

  it('falls back to the path alone when the base is missing', () => {
    expect(buildProfileShareUrl(undefined, '/zoe.harris')).toBe('/zoe.harris')
    expect(buildProfileShareUrl('   ', 'zoe.harris')).toBe('/zoe.harris')
  })
})
