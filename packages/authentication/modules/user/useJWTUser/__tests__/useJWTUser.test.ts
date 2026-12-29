import useCurrentUser from '../../useCurrentUser'
import useJWTUser from '../index'

vi.mock('../../useCurrentUser', () => ({ default: vi.fn() }))

describe('useJWTUser', () => {
  it('is useCurrentUser: same options in, same user and query out', () => {
    const result = { user: { id: 1 }, isLoading: false }
    ;(useCurrentUser as Mock).mockReturnValue(result)
    const ApiClass = { getUser: vi.fn() }
    const options = { staleTime: 5 }

    const returned = useJWTUser({ options, ApiClass, accessKeyName: 'Custom' } as never)

    expect(useCurrentUser).toHaveBeenCalledWith({ options, ApiClass })
    expect(returned).toBe(result)
  })
})
