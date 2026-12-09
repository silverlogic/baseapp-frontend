import { PropsWithChildren, ReactNode } from 'react'

import { render, screen, userEvent } from '@baseapp-frontend/test'

import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import ChatRoomOptions from '../index'
import { ChatRoomOptionsProps } from '../type'

vi.mock('react-native', () => ({
  StyleSheet: { create: <T,>(styles: T) => styles },
  View: ({ children }: PropsWithChildren) => <div>{children}</div>,
}))

vi.mock('react-native-paper', () => {
  const Menu = ({
    visible,
    anchor,
    children,
  }: PropsWithChildren<{ visible: boolean; anchor: ReactNode }>) => (
    <div>
      {anchor}
      {visible && <div role="menu">{children}</div>}
    </div>
  )
  Menu.Item = ({
    title,
    onPress,
    disabled,
  }: {
    title: string
    onPress: () => void
    disabled?: boolean
  }) => (
    <button type="button" role="menuitem" onClick={onPress} disabled={disabled}>
      {title}
    </button>
  )
  return {
    Menu,
    IconButton: ({ onPress }: { onPress: () => void }) => (
      <button type="button" onClick={onPress}>
        options
      </button>
    ),
  }
})

vi.mock('@baseapp-frontend/design-system/providers/native', () => ({
  useTheme: () => ({ colors: { error: { main: '#ff0000' } } }),
}))

const renderOptions = (props: Partial<ChatRoomOptionsProps> = {}) =>
  render(
    <IntlProvider locale="en">
      <ChatRoomOptions
        visible
        setVisible={vi.fn()}
        isArchived={false}
        isArchiveMutationInFlight={false}
        handleArchiveChat={vi.fn()}
        handleChatDetails={vi.fn()}
        handleGoToProfile={vi.fn()}
        handleDeleteChat={vi.fn()}
        {...props}
      />
    </IntlProvider>,
  )

describe('ChatRoomOptions (native)', () => {
  it.each([true, false])(
    'offers "Report chat" when a report handler is given (isGroup: %s)',
    async (isGroup) => {
      const handleReport = vi.fn()
      renderOptions({ isGroup, handleReport })

      await userEvent.click(screen.getByRole('menuitem', { name: 'Report chat' }))

      expect(handleReport).toHaveBeenCalledTimes(1)
    },
  )

  it('hides "Report chat" when the user cannot report the room', () => {
    renderOptions()

    expect(screen.queryByRole('menuitem', { name: 'Report chat' })).not.toBeInTheDocument()
  })

  it('shows a disabled "Reported" item once the room was reported', () => {
    renderOptions({ handleReport: vi.fn(), isReported: true })

    expect(screen.getByRole('menuitem', { name: 'Reported' })).toBeDisabled()
  })
})
