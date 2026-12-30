import { FC, StrictMode, useEffect } from 'react'

import { act, render } from '@baseapp-frontend/test'

import { vi } from 'vitest'

import useChatRoom from '../../useChatRoom'
import { LEFT_PANEL_CONTENT } from '../../useChatRoom/constants'
import ChatRoomProvider from '../index'
import { ChatRoomProviderProps, UseChatRoom } from '../types'

const setup = (initialProps: ChatRoomProviderProps = {}) => {
  let chatRoom: UseChatRoom
  const Consumer = () => {
    chatRoom = useChatRoom()
    return null
  }
  const getUI = (props: ChatRoomProviderProps) => (
    <ChatRoomProvider {...props}>
      <Consumer />
    </ChatRoomProvider>
  )
  const { rerender, unmount } = render(getUI(initialProps))

  return {
    getChatRoom: () => chatRoom,
    setProps: (props: ChatRoomProviderProps) => rerender(getUI(props)),
    unmount,
  }
}

describe('ChatRoomProvider', () => {
  it('starts with the room from roomId', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom } = setup({ roomId: 'room-1', onRoomChange })

    expect(getChatRoom().id).toBe('room-1')
    expect(getChatRoom().leftPanelContent).toBe(LEFT_PANEL_CONTENT.chatRoomList)
    expect(onRoomChange).not.toHaveBeenCalled()
  })

  it('follows roomId when it changes', () => {
    const { getChatRoom, setProps } = setup({ roomId: 'room-1' })
    act(() => {
      getChatRoom().setChatRoom({ participants: ['profile-1'] })
      getChatRoom().setLeftPanelContent(LEFT_PANEL_CONTENT.groupDetails)
    })

    setProps({ roomId: 'room-2' })

    expect(getChatRoom()).toMatchObject({
      id: 'room-2',
      participants: undefined,
      leftPanelContent: LEFT_PANEL_CONTENT.chatRoomList,
    })

    setProps({ roomId: undefined })

    expect(getChatRoom().id).toBeUndefined()
  })

  it('calls onRoomChange once when setChatRoom selects another room', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom } = setup({ roomId: 'room-1', onRoomChange })

    act(() => {
      getChatRoom().setChatRoom({ id: 'room-2' })
      // creating a chat sets the new room twice: in the mutation hook and in the form
      getChatRoom().setChatRoom({ id: 'room-2' })
    })

    expect(onRoomChange).toHaveBeenCalledTimes(1)
    expect(onRoomChange).toHaveBeenCalledWith('room-2')
  })

  it('calls onRoomChange when setChatRoom receives a function', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom } = setup({ roomId: 'room-1', onRoomChange })

    act(() => getChatRoom().setChatRoom(({ id }) => ({ id: `${id}-copy` })))

    expect(getChatRoom().id).toBe('room-1-copy')
    expect(onRoomChange).toHaveBeenCalledTimes(1)
    expect(onRoomChange).toHaveBeenCalledWith('room-1-copy')
  })

  it('calls onRoomChange with undefined on resetChatRoom', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom } = setup({ roomId: 'room-1', onRoomChange })

    act(() => {
      getChatRoom().resetChatRoom()
      getChatRoom().resetChatRoom()
    })

    expect(getChatRoom().id).toBeUndefined()
    expect(onRoomChange).toHaveBeenCalledTimes(1)
    expect(onRoomChange).toHaveBeenCalledWith(undefined)
  })

  it('does not call onRoomChange when roomId itself changes', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom, setProps } = setup({ roomId: 'room-1', onRoomChange })

    setProps({ roomId: 'room-2', onRoomChange })
    setProps({ roomId: undefined, onRoomChange })
    setProps({ roomId: 'room-1', onRoomChange })

    expect(getChatRoom().id).toBe('room-1')
    expect(onRoomChange).not.toHaveBeenCalled()
  })

  it('does not call onRoomChange when the room stays the same', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom } = setup({ roomId: 'room-1', onRoomChange })

    act(() => {
      getChatRoom().setChatRoom({ id: 'room-1' })
      getChatRoom().setChatRoom({ participants: ['profile-1'] })
      getChatRoom().setLeftPanelContent(LEFT_PANEL_CONTENT.createChat)
    })

    expect(onRoomChange).not.toHaveBeenCalled()
  })

  it('keeps the state set with the room when roomId catches up with it', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom, setProps } = setup({ roomId: 'room-1', onRoomChange })
    const state = {
      id: 'room-2',
      participants: ['profile-1'],
      leftPanelContent: LEFT_PANEL_CONTENT.groupDetails,
    }

    act(() => getChatRoom().setChatRoom(state))
    // a re-render before the new roomId arrives must not bring the previous room back
    setProps({ roomId: 'room-1', onRoomChange })
    expect(getChatRoom()).toMatchObject(state)

    setProps({ roomId: 'room-2', onRoomChange })
    expect(getChatRoom()).toMatchObject(state)
    expect(onRoomChange).toHaveBeenCalledTimes(1)
  })

  it('calls the latest onRoomChange', () => {
    const firstOnRoomChange = vi.fn()
    const lastOnRoomChange = vi.fn()
    const { getChatRoom, setProps } = setup({ onRoomChange: firstOnRoomChange })
    setProps({ onRoomChange: lastOnRoomChange })

    act(() => getChatRoom().setChatRoom({ id: 'room-1' }))

    expect(firstOnRoomChange).not.toHaveBeenCalled()
    expect(lastOnRoomChange).toHaveBeenCalledWith('room-1')
  })

  it('does not call onRoomChange after unmount', () => {
    const onRoomChange = vi.fn()
    const { getChatRoom, unmount } = setup({ roomId: 'room-1', onRoomChange })
    const { setChatRoom, resetChatRoom } = getChatRoom()
    unmount()

    // a chat creation can finish after the user left the page: Relay still calls onCompleted
    setChatRoom({ id: 'room-2' })
    resetChatRoom()

    expect(onRoomChange).not.toHaveBeenCalled()
  })

  it('calls onRoomChange under StrictMode, which runs effects twice', () => {
    const onRoomChange = vi.fn()
    let chatRoom: UseChatRoom | undefined
    const Consumer: FC = () => {
      chatRoom = useChatRoom()
      return null
    }
    render(
      <StrictMode>
        <ChatRoomProvider onRoomChange={onRoomChange}>
          <Consumer />
        </ChatRoomProvider>
      </StrictMode>,
    )

    act(() => chatRoom?.setChatRoom({ id: 'room-1' }))

    expect(onRoomChange).toHaveBeenCalledTimes(1)
    expect(onRoomChange).toHaveBeenCalledWith('room-1')
  })

  it('keeps its own room when used without props', () => {
    const { getChatRoom, setProps } = setup()

    act(() => getChatRoom().setChatRoom({ id: 'room-1' }))
    setProps({})
    expect(getChatRoom().id).toBe('room-1')

    act(() => getChatRoom().resetChatRoom())
    expect(getChatRoom().id).toBeUndefined()
  })

  it('keeps a room that a child selects on mount', () => {
    let selectedRoom: string | undefined
    const SelectOnMount: FC = () => {
      const { id, setChatRoom } = useChatRoom()
      selectedRoom = id
      useEffect(() => setChatRoom({ id: 'room-1' }), [setChatRoom])
      return null
    }

    render(
      <StrictMode>
        <ChatRoomProvider>
          <SelectOnMount />
        </ChatRoomProvider>
      </StrictMode>,
    )

    expect(selectedRoom).toBe('room-1')
  })
})
