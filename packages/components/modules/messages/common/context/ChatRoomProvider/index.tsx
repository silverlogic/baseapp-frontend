'use client'

import { FC, PropsWithChildren, createContext, useEffect, useRef } from 'react'

import { StoreApi, create } from 'zustand'

import { INITIAL_CHAT_ROOM_STATE } from './constants'
import { ChatRoomProviderProps, LeftPanelContentValues, UseChatRoom } from './types'

export const ChatRoomContext = createContext<StoreApi<UseChatRoom> | null>(null)

/**
 * Holds the selected room. Without props it keeps the room to itself.
 *
 * To keep the room somewhere else too (the web app keeps it in the URL), pass `roomId` and
 * `onRoomChange`: the provider follows `roomId` when it changes, and calls `onRoomChange` when
 * `setChatRoom` or `resetChatRoom` changes the room. A `roomId` that only catches up with the
 * room already selected changes nothing, so state set together with the room is kept.
 * `onRoomChange` is not called once the provider has unmounted.
 */
const ChatRoomProvider: FC<PropsWithChildren<ChatRoomProviderProps>> = ({
  children,
  roomId,
  onRoomChange,
}) => {
  const onRoomChangeRef = useRef(onRoomChange)
  onRoomChangeRef.current = onRoomChange

  // the store outlives the provider: a chat creation that finishes after the user left the page
  // still calls setChatRoom, and must not bring them back. Starts true because the effects of
  // the children, which can select a room, run before the one below.
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const storeRef = useRef<StoreApi<UseChatRoom> | undefined>(undefined)
  if (!storeRef.current) {
    storeRef.current = create<UseChatRoom>((set, get) => {
      const updateChatRoom: UseChatRoom['setChatRoom'] = (state) => {
        const previousId = get().id
        set(state)
        const { id } = get()
        if (id !== previousId && isMountedRef.current) onRoomChangeRef.current?.(id)
      }

      return {
        ...INITIAL_CHAT_ROOM_STATE,
        id: roomId,

        setChatRoom: (state) => updateChatRoom(state),
        resetChatRoom: () => updateChatRoom({ ...INITIAL_CHAT_ROOM_STATE }),
        setLeftPanelContent: (content: LeftPanelContentValues) =>
          set({ leftPanelContent: content }),
      }
    })
  }

  // compared with the last roomId, not only with the store: on mount, a room that a child has
  // just selected must not be replaced
  const followedRoomIdRef = useRef(roomId)
  useEffect(() => {
    if (followedRoomIdRef.current === roomId) return
    followedRoomIdRef.current = roomId

    const store = storeRef.current
    if (store && store.getState().id !== roomId) {
      store.setState({ ...INITIAL_CHAT_ROOM_STATE, id: roomId })
    }
  }, [roomId])

  return <ChatRoomContext.Provider value={storeRef.current}>{children}</ChatRoomContext.Provider>
}

export default ChatRoomProvider
