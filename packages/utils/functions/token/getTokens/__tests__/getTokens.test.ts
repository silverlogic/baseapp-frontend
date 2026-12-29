import type { Mock } from 'vitest'

import { getTokens } from '..'

vi.mock('../../../api/resolveApiUrl', () => ({
  resolveApiUrl: vi.fn(async () => ({ url: 'https://api.test/v1', headers: {} })),
}))
vi.mock('../../../expo', () => ({ getExpoConstant: vi.fn(() => undefined) }))

global.fetch = vi.fn()

const answer = (body: unknown) =>
  (global.fetch as Mock).mockResolvedValueOnce({ ok: true, status: 200, json: async () => body })

const lastCall = () => {
  const [url, init] = (global.fetch as Mock).mock.calls[0] ?? []
  return { url, body: init.body }
}

describe('getTokens', () => {
  const originalStrategy = process.env.NEXT_PUBLIC_AUTH_STRATEGY

  beforeEach(() => {
    vi.clearAllMocks()
    delete process.env.NEXT_PUBLIC_AUTH_STRATEGY
  })

  afterAll(() => {
    process.env.NEXT_PUBLIC_AUTH_STRATEGY = originalStrategy
  })

  it('refreshes against /auth/refresh with { refresh } when the strategy is jwt', async () => {
    answer({ access: 'a2' })

    await expect(getTokens('r1')).resolves.toEqual({ access: 'a2', refresh: undefined })
    expect(lastCall()).toEqual({
      url: 'https://api.test/v1/auth/refresh',
      body: JSON.stringify({ refresh: 'r1' }),
    })
  })

  it('refreshes against the AllAuth endpoint when the strategy is allauth', async () => {
    process.env.NEXT_PUBLIC_AUTH_STRATEGY = 'allauth'
    answer({ status: 200, data: { access_token: 'a2', refresh_token: 'r2' } })

    await expect(getTokens('r1')).resolves.toEqual({ access: 'a2', refresh: 'r2' })
    expect(lastCall()).toEqual({
      url: 'https://api.test/v1/_allauth/app/v1/tokens/refresh',
      body: JSON.stringify({ refresh_token: 'r1' }),
    })
  })

  it('falls back to jwt when the strategy variable is empty', async () => {
    process.env.NEXT_PUBLIC_AUTH_STRATEGY = ''
    answer({ access: 'a2' })

    await getTokens('r1')

    expect(lastCall().url).toBe('https://api.test/v1/auth/refresh')
  })
})
