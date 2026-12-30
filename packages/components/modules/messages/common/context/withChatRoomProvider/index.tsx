import { FC } from 'react'

import ChatRoomProvider from '../ChatRoomProvider'
import { ChatRoomProviderProps } from '../ChatRoomProvider/types'

const withChatRoomProvider =
  <TProps extends {}>(Component: FC<TProps>) =>
  (props: TProps & ChatRoomProviderProps) => {
    const { roomId, onRoomChange } = props

    return (
      <ChatRoomProvider roomId={roomId} onRoomChange={onRoomChange}>
        <Component {...props} />
      </ChatRoomProvider>
    )
  }

export default withChatRoomProvider
