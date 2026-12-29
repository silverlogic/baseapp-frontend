import { render, screen, userEvent } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material/styles'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import { ProfileComponentFragment$key } from '../../../../../__generated__/ProfileComponentFragment.graphql'
import ProfileComponent from '../index'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
vi.mock('../../../common', () => ({ ProfileComponentFragment: {}, formatFollowCount: () => '0' }))
vi.mock('react-relay', () => ({
  useFragment: () => ({ id: 'profile-1', name: 'Jane Doe', urlPath: { path: '/jane-doe' } }),
}))
vi.mock('@baseapp-frontend/utils', async () => ({
  ...(await vi.importActual('@baseapp-frontend/utils')),
  useNotification: () => ({ sendToast: vi.fn() }),
}))
// Neighbours of the edit button that need Relay
vi.mock('../../../../reports/web', () => ({ ReportButtonWithDialog: () => null }))
vi.mock('../BlockButtonWithDialog', () => ({ default: () => null }))
vi.mock('../FollowToggleButton', () => ({ default: () => null }))

describe('ProfileComponent', () => {
  it("opens the profile's settings from Edit Profile", async () => {
    render(
      <IntlProvider locale="en">
        <ThemeProvider theme={createTheme()}>
          <ProfileComponent
            profile={{} as ProfileComponentFragment$key}
            currentProfileId="profile-1"
          />
        </ThemeProvider>
      </IntlProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Edit Profile' }))

    expect(push).toHaveBeenCalledWith('/profile/profile-1/settings/edit-profile')
  })
})
