import { getActiveChatRoomId, setActiveChatRoomId } from '..'

describe('activeChatRoom', () => {
  it('stores and clears the active room id', () => {
    setActiveChatRoomId('R1')
    expect(getActiveChatRoomId()).toBe('R1')
    setActiveChatRoomId(null)
    expect(getActiveChatRoomId()).toBeNull()
  })
})
