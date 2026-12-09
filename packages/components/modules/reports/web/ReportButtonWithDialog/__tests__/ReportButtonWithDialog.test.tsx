import { screen, userEvent } from '@baseapp-frontend/test'

// Plain RTL render: MUI needs its default theme, which the shared test wrapper replaces.
import { render } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import ReportButtonWithDialog from '../index'

// The barrel also exports the Relay documents, which need the Babel transform.
vi.mock('../../../common', async () => ({
  REPORT_MESSAGES: (await vi.importActual('../../../common/constants')).REPORT_MESSAGES,
}))
vi.mock('../../ReportDialog', () => ({
  default: ({ open }: { open: boolean }) => (open ? <div role="dialog">report dialog</div> : null),
}))

const renderButton = (props: Partial<Parameters<typeof ReportButtonWithDialog>[0]> = {}) =>
  render(
    <IntlProvider locale="en">
      <ReportButtonWithDialog targetId="target-1" handleClose={vi.fn()} {...props} />
    </IntlProvider>,
  )

describe('ReportButtonWithDialog', () => {
  it('opens the report dialog from the "Report" item', async () => {
    renderButton()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Report' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows a disabled "Reported" item once the target was reported', () => {
    renderButton({ isReported: true })

    const item = screen.getByRole('menuitem', { name: 'Reported' })
    expect(item).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByRole('menuitem', { name: 'Report' })).not.toBeInTheDocument()
  })
})
