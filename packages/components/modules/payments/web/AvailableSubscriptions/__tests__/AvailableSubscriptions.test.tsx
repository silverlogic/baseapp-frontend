import { PropsWithChildren } from 'react'

import { render, screen } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material'
import { IntlProvider } from 'react-intl'

import AvailableSubscriptions from '../index'

// the shared wrapper's empty theme lacks what MUI reads
const theme = createTheme()
const wrapper = ({ children }: PropsWithChildren) => (
  <IntlProvider locale="en">
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
  </IntlProvider>
)

vi.mock('@baseapp-frontend/design-system/hooks/web', () => ({ useResponsive: () => false }))
vi.mock('../../hooks/useStripeHook', () => {
  const createPlan = (id: string, name: string) => ({
    id,
    name,
    images: [],
    defaultPrice: { unitAmount: 1000, recurring: { interval: 'month' } },
  })
  return {
    default: () => ({
      useListProducts: () => ({ data: [createPlan('basic', 'Basic'), createPlan('pro', 'Pro')] }),
      useGetCustomer: () => ({
        data: { subscriptions: [{ status: 'active', productsIds: ['basic'] }] },
      }),
    }),
  }
})

describe('AvailableSubscriptions', () => {
  it("links the active plan to the app's page for it", () => {
    render(<AvailableSubscriptions manageSubscriptionUrl="/plan" />, { wrapper })

    expect(screen.getByRole('link', { name: 'Manage Subscription' })).toHaveAttribute(
      'href',
      '/plan',
    )
  })

  it('has no link to manage the plan when the app has no page for it', () => {
    render(<AvailableSubscriptions />, { wrapper })

    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Subscribe' })).toBeInTheDocument()
    expect(screen.queryByText('Manage Subscription')).toBeNull()
  })
})
