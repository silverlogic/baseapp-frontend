import { PropsWithChildren } from 'react'

import { render, screen, userEvent } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material'
import { IntlProvider } from 'react-intl'

import ConfirmationSubscriptionModal from '../index'

// the shared wrapper's empty theme lacks what MUI reads
const theme = createTheme()
const wrapper = ({ children }: PropsWithChildren) => (
  <IntlProvider locale="en">
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
  </IntlProvider>
)

vi.mock('@baseapp-frontend/authentication/modules/user', () => ({
  getUser: () => ({ email: 'jane@test.com' }),
}))

describe('ConfirmationSubscriptionModal', () => {
  it("links to the app's page for the plan", () => {
    render(
      <ConfirmationSubscriptionModal
        open
        onClose={vi.fn()}
        orderNumber={null}
        planDetailsHref="/plan"
      />,
      { wrapper },
    )

    expect(screen.getByRole('link', { name: 'Plan Details' })).toHaveAttribute('href', '/plan')
    expect(screen.getByText(/clicking on the button below/)).toBeInTheDocument()
  })

  it('only closes when the app has no page for the plan', async () => {
    const onClose = vi.fn()
    render(<ConfirmationSubscriptionModal open onClose={onClose} orderNumber={null} />, { wrapper })

    expect(screen.queryByText('Plan Details')).toBeNull()
    expect(screen.queryByText(/button below/)).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
