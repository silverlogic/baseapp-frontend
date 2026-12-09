import { screen, userEvent } from '@baseapp-frontend/test'

// Plain RTL render: MUI needs its default theme, which the shared test wrapper replaces.
import { render } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import PostHeader from '../index'
import { PostHeaderProps } from '../types'

const { useFragment, PROFILE_FRAGMENT, HEADER_FRAGMENT } = vi.hoisted(() => ({
  useFragment: vi.fn(),
  PROFILE_FRAGMENT: { name: 'profile' },
  HEADER_FRAGMENT: { name: 'header' },
}))

vi.mock('react-relay', () => ({ useFragment }))
vi.mock('../../../../profiles/common', () => ({ ProfileItemFragment: PROFILE_FRAGMENT }))
vi.mock('../../../common', () => ({ PostHeaderFragment: HEADER_FRAGMENT }))
vi.mock('../../../../reports/web', () => ({
  ReportButtonWithDialog: ({ targetId, isReported }: { targetId: string; isReported: boolean }) => (
    <li role="menuitem">
      report {targetId} {isReported ? 'reported' : 'not reported'}
    </li>
  ),
}))

const profile = { id: 'profile-1', name: 'Alice', image: null, urlPath: { path: '/alice' } }

const renderHeader = (header: {
  id: string
  canReport: boolean
  myReport: { id: string } | null
}) => {
  useFragment.mockImplementation((fragment) => (fragment === PROFILE_FRAGMENT ? profile : header))
  return render(
    <IntlProvider locale="en">
      <PostHeader post={{} as PostHeaderProps['post']} />
    </IntlProvider>,
  )
}

describe('PostHeader', () => {
  it('hides the options button on posts the user cannot report (e.g. their own)', () => {
    renderHeader({ id: 'post-1', canReport: false, myReport: null })

    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Post Options' })).not.toBeInTheDocument()
  })

  it('offers "Report" in the options menu on other users\' posts', async () => {
    renderHeader({ id: 'post-1', canReport: true, myReport: null })

    await userEvent.click(screen.getByRole('button', { name: 'Post Options' }))

    expect(screen.getByText('report post-1 not reported')).toBeInTheDocument()
  })

  it('passes the reported state to the menu item', async () => {
    renderHeader({ id: 'post-1', canReport: true, myReport: { id: 'report-1' } })

    await userEvent.click(screen.getByRole('button', { name: 'Post Options' }))

    expect(screen.getByText('report post-1 reported')).toBeInTheDocument()
  })
})
