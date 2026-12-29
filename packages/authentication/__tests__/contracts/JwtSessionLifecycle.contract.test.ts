import { getTokens } from '@baseapp-frontend/utils/functions/token/getTokens'

import { createJwtSession } from '../../modules/auth-strategy/jwt'
import type { SessionMaterial } from '../../modules/auth-strategy/types'

vi.mock('@baseapp-frontend/utils/functions/token/getTokens')

const mockedGetTokens = vi.mocked(getTokens)

const base64Url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

const nowInSeconds = () => Math.floor(Date.now() / 1000)

const token = (email: string, exp: number) =>
  `${base64Url({ alg: 'HS256' })}.${base64Url({
    token_type: 'access',
    exp,
    iat: exp - 300,
    jti: 'jti',
    id: 1,
    email,
    profile: { id: 'UHJvZmlsZTox', name: 'Test', image: null, url_path: '/test' },
  })}.signature`

const material = (overrides: Partial<SessionMaterial>): SessionMaterial => ({
  accessToken: null,
  refreshToken: null,
  sessionToken: null,
  user: null,
  ...overrides,
})

describe('StrategySession — jwt — contract', () => {
  const session = createJwtSession()

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('evaluate reads the user, profile included, from a valid access token', async () => {
    const state = await session.evaluate(
      material({ accessToken: token('user@company.com', nowInSeconds() + 300), refreshToken: 'r' }),
    )

    expect(state.status).toBe('authenticated')
    expect(state.user).toEqual({
      id: 1,
      email: 'user@company.com',
      profile: { id: 'UHJvZmlsZTox', name: 'Test', image: null, urlPath: '/test' },
    })
  })

  it('evaluate returns expired for an expired access token with a refresh token', async () => {
    const state = await session.evaluate(
      material({ accessToken: token('user@company.com', nowInSeconds() - 10), refreshToken: 'r' }),
    )

    expect(state.status).toBe('expired')
  })

  it('evaluate returns expired when only the refresh token is left', async () => {
    const state = await session.evaluate(material({ refreshToken: 'r' }))

    expect(state.status).toBe('expired')
  })

  it('evaluate returns anonymous without tokens', async () => {
    const state = await session.evaluate(material({}))

    expect(state.status).toBe('anonymous')
    expect(state.user).toBeNull()
  })

  it('refresh keeps the refresh token SimpleJWT did not rotate, and reads the user from the new access token', async () => {
    const fresh = token('renamed@company.com', nowInSeconds() + 300)
    mockedGetTokens.mockResolvedValue({ access: fresh })

    const state = await session.refresh(
      material({ accessToken: token('user@company.com', nowInSeconds() - 10), refreshToken: 'r1' }),
    )

    expect(mockedGetTokens).toHaveBeenCalledWith('r1')
    expect(state.status).toBe('authenticated')
    expect(state.session).toMatchObject({ accessToken: fresh, refreshToken: 'r1' })
    expect(state.user?.email).toBe('renamed@company.com')
  })

  it('refresh returns anonymous when the refresh fails', async () => {
    mockedGetTokens.mockRejectedValue(new Error('Failed to get access token.'))

    const state = await session.refresh(material({ refreshToken: 'r1' }))

    expect(state.status).toBe('anonymous')
  })

  it('refresh is single-flight for the same refresh token', async () => {
    mockedGetTokens.mockResolvedValue({ access: token('user@company.com', nowInSeconds() + 300) })

    await Promise.all([
      session.refresh(material({ refreshToken: 'r1' })),
      session.refresh(material({ refreshToken: 'r1' })),
    ])

    expect(mockedGetTokens).toHaveBeenCalledTimes(1)
  })
})
