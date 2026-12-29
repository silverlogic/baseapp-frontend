import { getServerSession } from '../../../../session/server'
import getUserSSR from '../index'

vi.mock('../../../../session/server', () => ({
  getServerSession: vi.fn(),
}))

describe('getUserSSR', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the server session's user, whichever strategy is active", async () => {
    const user = { id: 1, email: 'user@company.com', firstName: 'John', lastName: 'Doe' }
    ;(getServerSession as Mock).mockResolvedValue({ status: 'authenticated', user })

    expect(await getUserSSR()).toEqual(user)
  })

  it('returns null when there is no session', async () => {
    ;(getServerSession as Mock).mockResolvedValue({ status: 'anonymous', user: null })

    expect(await getUserSSR()).toBeNull()
  })
})
