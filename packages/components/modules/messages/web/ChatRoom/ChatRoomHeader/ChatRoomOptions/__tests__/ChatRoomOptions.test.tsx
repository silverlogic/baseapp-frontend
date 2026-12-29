import { screen } from '@baseapp-frontend/test'

// Plain RTL render: MUI needs its default theme, which the shared test wrapper replaces.
import { render } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import ChatRoomOptions from '../index'
import { ChatRoomOptionsProps } from '../types'

vi.mock('../../../../../../reports/web', () => ({
  ReportButtonWithDialog: ({ targetId, isReported }: { targetId: string; isReported: boolean }) => (
    <li role="menuitem">
      report {targetId} {isReported ? 'reported' : 'not reported'}
    </li>
  ),
}))

const renderOptions = (props: Partial<ChatRoomOptionsProps> = {}) =>
  render(
    <IntlProvider locale="en">
      <ChatRoomOptions
        isArchived={false}
        isArchiveMutationInFlight={false}
        isGroup
        onArchiveClicked={vi.fn()}
        onDetailsClicked={vi.fn()}
        onLeaveClicked={vi.fn()}
        onContactDetailsClicked={vi.fn()}
        {...props}
      />
    </IntlProvider>,
  )

describe('ChatRoomOptions', () => {
  it.each([true, false])('offers "Report" when the user can report (isGroup: %s)', (isGroup) => {
    renderOptions({ isGroup, roomId: 'room-1', canReport: true })

    expect(screen.getByText('report room-1 not reported')).toBeInTheDocument()
  })

  it('hides "Report" when the user cannot report the room', () => {
    renderOptions({ roomId: 'room-1', canReport: false })

    expect(screen.queryByText(/report room-1/)).not.toBeInTheDocument()
  })

  it('passes the reported state through', () => {
    renderOptions({ roomId: 'room-1', canReport: true, isReported: true })

    expect(screen.getByText('report room-1 reported')).toBeInTheDocument()
  })
})
