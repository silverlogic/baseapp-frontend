import { act, renderHook } from '@testing-library/react'
import { vi } from 'vitest'

import useStartChatWithProfile from '../index'

const { commitMock, currentProfileMock, sendToastMock, sendMutationErrorToastMock, storeRecords } =
  vi.hoisted(() => ({
    commitMock: vi.fn(),
    currentProfileMock: { current: { id: 'Profile:me' } as { id: string } | null },
    sendToastMock: vi.fn(),
    sendMutationErrorToastMock: vi.fn(),
    storeRecords: { current: new Set<string>() },
  }))

vi.mock('react-relay', () => ({
  graphql: (strings: TemplateStringsArray) => strings.join(''),
  useMutation: () => [commitMock, false],
  useRelayEnvironment: () => ({
    getStore: () => ({
      getSource: () => ({ get: (id: string) => (storeRecords.current.has(id) ? { id } : null) }),
    }),
  }),
  ConnectionHandler: {
    getConnectionID: (id: string, key: string) => `client:${id}:__${key}_connection`,
  },
}))

vi.mock('@baseapp-frontend/authentication', () => ({
  useCurrentProfile: () => ({ currentProfile: currentProfileMock.current }),
}))

vi.mock('@baseapp-frontend/utils', () => ({
  useNotification: () => ({
    sendToast: sendToastMock,
    sendMutationErrorToast: sendMutationErrorToastMock,
  }),
}))

describe('useStartChatWithProfile', () => {
  beforeEach(() => {
    commitMock.mockReset()
    sendToastMock.mockReset()
    sendMutationErrorToastMock.mockReset().mockReturnValue(undefined)
    currentProfileMock.current = { id: 'Profile:me' }
    storeRecords.current = new Set(['client:Profile:me:__roomsList_chatRooms_connection'])
  })

  it('creates the 1:1 room on the rooms-list connection and reports the room id', () => {
    const onRoomReady = vi.fn()
    const { result } = renderHook(() => useStartChatWithProfile({ onRoomReady }))

    act(() => result.current.startChat('Profile:zoe'))

    expect(commitMock).toHaveBeenCalledTimes(1)
    const config = commitMock.mock.calls[0][0]
    expect(config.variables).toEqual({
      input: { profileId: 'Profile:me', participants: ['Profile:zoe'] },
      connections: ['client:Profile:me:__roomsList_chatRooms_connection'],
    })

    config.onCompleted({ chatRoomCreate: { room: { node: { id: 'ChatRoom:1' } } } }, null)
    expect(onRoomReady).toHaveBeenCalledWith('ChatRoom:1')
  })

  it('works without a ChatRoomProvider mounted (profile screen)', () => {
    const onRoomReady = vi.fn()
    expect(() => renderHook(() => useStartChatWithProfile({ onRoomReady }))).not.toThrow()
  })

  it('skips the rooms-list connection when it is not in the store yet', () => {
    storeRecords.current = new Set()
    const { result } = renderHook(() => useStartChatWithProfile({ onRoomReady: vi.fn() }))

    act(() => result.current.startChat('Profile:zoe'))

    expect(commitMock.mock.calls[0][0].variables.connections).toEqual([])
  })

  it('does not navigate when the payload carries errors or no room', () => {
    const onRoomReady = vi.fn()
    const { result } = renderHook(() => useStartChatWithProfile({ onRoomReady }))

    act(() => result.current.startChat('Profile:zoe'))
    const config = commitMock.mock.calls[0][0]

    sendMutationErrorToastMock.mockReturnValueOnce('You are blocked')
    config.onCompleted(
      { chatRoomCreate: { room: { node: { id: 'ChatRoom:1' } }, errors: [{ messages: ['x'] }] } },
      null,
    )
    config.onCompleted({ chatRoomCreate: { room: null } }, null)
    expect(onRoomReady).not.toHaveBeenCalled()
  })

  it('toasts transport errors', () => {
    const { result } = renderHook(() => useStartChatWithProfile({ onRoomReady: vi.fn() }))

    act(() => result.current.startChat('Profile:zoe'))
    commitMock.mock.calls[0][0].onError(new Error('Network down'))

    expect(sendToastMock).toHaveBeenCalledWith('Network down', { type: 'error' })
  })

  it('disposes a pending request on unmount and never navigates afterwards', () => {
    const dispose = vi.fn()
    commitMock.mockReturnValue({ dispose })
    const onRoomReady = vi.fn()
    const { result, unmount } = renderHook(() => useStartChatWithProfile({ onRoomReady }))

    act(() => result.current.startChat('Profile:zoe'))
    const config = commitMock.mock.calls[0][0]
    unmount()

    expect(dispose).toHaveBeenCalledTimes(1)
    config.onCompleted({ chatRoomCreate: { room: { node: { id: 'ChatRoom:1' } } } }, null)
    config.onError(new Error('late failure'))
    expect(onRoomReady).not.toHaveBeenCalled()
    expect(sendToastMock).not.toHaveBeenCalled()
  })

  it('is a no-op without a current profile or a target', () => {
    currentProfileMock.current = null
    const { result } = renderHook(() => useStartChatWithProfile({ onRoomReady: vi.fn() }))

    act(() => result.current.startChat('Profile:zoe'))
    currentProfileMock.current = { id: 'Profile:me' }
    act(() => result.current.startChat(''))

    expect(commitMock).not.toHaveBeenCalled()
  })
})
