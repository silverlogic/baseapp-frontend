import { FC } from 'react'

import { render, screen, userEvent } from '@baseapp-frontend/test'

import { vi } from 'vitest'

import useChatRoom from '../../useChatRoom'
import withChatRoomProvider from '../index'

const Room: FC<{ label: string }> = ({ label }) => {
  const { id, setChatRoom } = useChatRoom()
  return (
    <button type="button" onClick={() => setChatRoom({ id: 'room-2' })}>
      {`${label}: ${id}`}
    </button>
  )
}

const RoomWithProvider = withChatRoomProvider(Room)

describe('withChatRoomProvider', () => {
  it('passes roomId and onRoomChange to the provider', async () => {
    const onRoomChange = vi.fn()
    render(<RoomWithProvider label="Room" roomId="room-1" onRoomChange={onRoomChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Room: room-1' }))

    expect(screen.getByRole('button', { name: 'Room: room-2' })).toBeInTheDocument()
    expect(onRoomChange).toHaveBeenCalledWith('room-2')
  })
})
