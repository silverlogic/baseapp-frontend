import { CURRENT_USER_KEY_NAME } from '@baseapp-frontend/utils/constants/jwt'
import { getToken } from '@baseapp-frontend/utils/functions/token/getToken'

import getUser from '../index'
import jwt from './fixtures/jwt.json'

vi.mock('@baseapp-frontend/utils/functions/token/getToken', () => ({
  getToken: vi.fn(),
}))

describe('getUser', () => {
  it('should return the user from the JWT token', () => {
    ;(getToken as Mock).mockReturnValue(jwt.token)
    const user = getUser()
    expect(user?.email).toBe('user@company.com')
    expect(user?.firstName).toBe('John')
    expect(user?.lastName).toBe('Doe')
  })

  it('should return null if no token is set', () => {
    ;(getToken as Mock).mockReturnValue(undefined)
    const user = getUser()
    expect(user).toBeNull()
  })
})

describe('getUser with the allauth strategy', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the user the session stored, since AllAuth tokens carry no user', () => {
    vi.stubEnv('NEXT_PUBLIC_AUTH_STRATEGY', 'allauth')
    const stored = { id: 7, email: 'allauth@company.com', firstName: 'Ada' }
    ;(getToken as Mock).mockImplementation((key: string) =>
      key === CURRENT_USER_KEY_NAME ? JSON.stringify(stored) : 'opaque-allauth-access-token',
    )

    expect(getUser()).toEqual(stored)
  })

  it('returns null when no user is stored', () => {
    vi.stubEnv('NEXT_PUBLIC_AUTH_STRATEGY', 'allauth')
    ;(getToken as Mock).mockReturnValue(undefined)

    expect(getUser()).toBeNull()
  })
})
