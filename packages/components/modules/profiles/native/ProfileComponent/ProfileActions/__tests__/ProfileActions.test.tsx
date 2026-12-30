import { render, screen, userEvent } from '@baseapp-frontend/test'

import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import ProfileActions from '../index'

const { push, doubles } = vi.hoisted(() => ({
  push: vi.fn(),
  doubles: () => import('../../../../../__shared__/native/__tests__/__utils__/nativeDoubles'),
}))

vi.mock('expo-router', () => ({ useRouter: () => ({ push }) }))
vi.mock('@baseapp-frontend/utils', () => ({ useNotification: () => ({ sendToast: vi.fn() }) }))

// The React Native platform, replaced by DOM stand-ins.
vi.mock('react-native', async () => (await doubles()).reactNative)
vi.mock(
  '@baseapp-frontend/design-system/components/native/buttons',
  async () => (await doubles()).designSystemNative.buttons,
)
vi.mock('@baseapp-frontend/design-system/components/native/icons', async () => ({
  ...(await doubles()).designSystemNative.icons,
  UnblockIcon: () => null,
}))
vi.mock(
  '@baseapp-frontend/design-system/components/native/views',
  async () => (await doubles()).designSystemNative.views,
)

// Not shown on the own profile.
vi.mock('../../../../../reports/native', () => ({ ReportDrawer: () => null }))
vi.mock('../../BlockDrawer', () => ({ default: () => null }))
vi.mock('../../FollowToggleButton', () => ({ default: () => null }))
vi.mock('../../MessageButton', () => ({ default: () => null }))
vi.mock('../../MoreButton', () => ({ default: () => null }))
vi.mock('../../ProfileMoreDrawer', () => ({ default: () => null }))
vi.mock('../../UnblockDialog', () => ({ default: () => null }))
vi.mock('../../utils', () => ({ shareProfile: vi.fn() }))

describe('ProfileActions', () => {
  it("opens the profile's own settings from Edit Profile, with the id encoded", async () => {
    render(
      <IntlProvider locale="en">
        <ProfileActions
          profileId="UHJvZmlsZTo0Mg=="
          name="Jane"
          image={null}
          path="/jane"
          isOwnProfile
          isFollowedByMe={false}
          isBlockedByMe={false}
        />
      </IntlProvider>,
    )

    await userEvent.click(screen.getByText('Edit Profile'))

    expect(push).toHaveBeenCalledWith('/profile/UHJvZmlsZTo0Mg%3D%3D/settings/edit-profile')
  })
})
