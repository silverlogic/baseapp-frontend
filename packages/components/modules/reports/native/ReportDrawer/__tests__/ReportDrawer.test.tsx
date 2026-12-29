import { ComponentProps, PropsWithChildren } from 'react'

import { act, render, screen, userEvent } from '@baseapp-frontend/test'

import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import { bottomDrawerControl } from '../../../../__shared__/native/__tests__/__utils__/nativeDoubles'
import ReportDrawer from '../index'

type MutationConfig = {
  variables: { input: Record<string, unknown> }
  onCompleted: (response: unknown, errors: unknown[] | null) => void
  onError: (error: Error) => void
}

const { useLazyLoadQuery, commitMutation, doubles } = vi.hoisted(() => ({
  useLazyLoadQuery: vi.fn(),
  commitMutation: vi.fn(),
  doubles: () => import('../../../../__shared__/native/__tests__/__utils__/nativeDoubles'),
}))

// The Relay boundary: the report types query and the create mutation.
vi.mock('react-relay', () => ({ useLazyLoadQuery }))
vi.mock('../../../common/graphql/queries/ReportTypeList', () => ({ ReportTypeListQuery: {} }))
vi.mock('../../../common/graphql/mutations/ReportCreate', () => ({
  useReportCreateMutation: () => [commitMutation, false],
}))

// The React Native platform, replaced by DOM stand-ins.
vi.mock('react-native', async () => (await doubles()).reactNative)
vi.mock('react-native-paper', async () => (await doubles()).reactNativePaper)
vi.mock('@gorhom/bottom-sheet', async () => (await doubles()).bottomSheet)
vi.mock(
  '@baseapp-frontend/design-system/components/native/buttons',
  async () => (await doubles()).designSystemNative.buttons,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/drawers',
  async () => (await doubles()).designSystemNative.drawers,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/icons',
  async () => (await doubles()).designSystemNative.icons,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/inputs',
  async () => (await doubles()).designSystemNative.inputs,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/typographies',
  async () => (await doubles()).designSystemNative.typographies,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/views',
  async () => (await doubles()).designSystemNative.views,
)
vi.mock(
  '@baseapp-frontend/design-system/providers/native',
  async () => (await doubles()).designSystemNative.providers,
)

const COMMENT_ID = 'comment-1'

const reportTypeEdge = (key: string, label: string, subTypeLabels: string[] = []) => ({
  node: {
    id: `type-${key}`,
    key,
    label,
    subTypes: {
      edges: subTypeLabels.map((subTypeLabel) => ({
        node: {
          id: `subtype-${subTypeLabel}`,
          key: subTypeLabel.toLowerCase(),
          label: subTypeLabel,
          parentType: { id: `type-${key}` },
        },
      })),
    },
  },
})

const IntlWrapper = ({ children }: PropsWithChildren) => (
  <IntlProvider locale="en">{children}</IntlProvider>
)

const renderDrawer = (props: Partial<ComponentProps<typeof ReportDrawer>> = {}) => {
  const onClose = vi.fn()
  const drawer = (visible: boolean) => (
    <ReportDrawer targetId={COMMENT_ID} visible={visible} onClose={onClose} {...props} />
  )
  const { rerender } = render(drawer(true), { wrapper: IntlWrapper })

  return { onClose, setVisible: (visible: boolean) => rerender(drawer(visible)) }
}

const lastMutation = () => commitMutation.mock.calls.at(-1)![0] as MutationConfig

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))

describe('ReportDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    bottomDrawerControl.holdOpening = false
    useLazyLoadQuery.mockReturnValue({
      allReportTypes: {
        edges: [
          reportTypeEdge('other', 'Other'),
          reportTypeEdge('spam', 'Spam'),
          reportTypeEdge('fake', 'Fake', ['Scam', 'Impersonation']),
        ],
      },
    })
  })

  it('stays closed and loads nothing until it is visible', () => {
    renderDrawer({ visible: false })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useLazyLoadQuery).not.toHaveBeenCalled()
  })

  it('opens on the report types of the target, the catch-all one last', () => {
    renderDrawer()

    expect(screen.getByText('Why are you reporting this?')).toBeInTheDocument()
    expect(useLazyLoadQuery).toHaveBeenCalledWith(expect.anything(), {
      topLevelOnly: true,
      targetObjectId: COMMENT_ID,
    })
    expect(
      screen
        .getAllByRole('button', { name: /^(Fake|Spam|Other)$/ })
        .map((type) => type.textContent),
    ).toEqual(['Fake', 'Spam', 'Other'])
  })

  it('reports with a type alone: the description is optional', async () => {
    const { onClose } = renderDrawer()

    await press('Spam')
    expect(screen.getByText('How would you describe the problem?')).toBeInTheDocument()

    await press('Submit Report')
    expect(lastMutation().variables).toEqual({
      input: { targetObjectId: COMMENT_ID, reportTypeId: 'type-spam', reportSubject: '' },
    })

    act(() => lastMutation().onCompleted({ reportCreate: { errors: null } }, null))
    expect(screen.getByText('Thanks for reporting Spam')).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()

    await press('Close')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('sends the description when one is typed', async () => {
    renderDrawer()

    await press('Other')
    await userEvent.type(screen.getByRole('textbox'), 'Repeated advertising')
    await press('Submit Report')

    expect(lastMutation().variables.input).toMatchObject({
      reportTypeId: 'type-other',
      reportSubject: 'Repeated advertising',
    })
  })

  it('asks for the sub-type of a type that has them', async () => {
    renderDrawer()

    await press('Fake')
    expect(screen.getByText('Fake')).toBeInTheDocument()
    expect(screen.queryByText('Why are you reporting this?')).not.toBeInTheDocument()

    await press('Impersonation')
    expect(screen.getByText('How would you describe the problem?')).toBeInTheDocument()
  })

  it('reports the sub-type the user picked', async () => {
    renderDrawer()

    await press('Fake')
    await press('Scam')
    await press('Submit Report')

    expect(lastMutation().variables.input).toMatchObject({ reportTypeId: 'subtype-Scam' })
  })

  it('closes when the report is rejected', async () => {
    const { onClose } = renderDrawer()
    await press('Spam')
    await press('Submit Report')

    act(() => lastMutation().onError(new Error('duplicate key value')))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('tells the parent when the user swipes it down', async () => {
    const { onClose } = renderDrawer()

    await press('swipe down')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('still closes, and tells the parent, when hidden before it finished opening', () => {
    bottomDrawerControl.holdOpening = true
    const { onClose, setVisible } = renderDrawer()

    setVisible(false)
    expect(onClose).not.toHaveBeenCalled()

    bottomDrawerControl.finishOpening()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('starts over the next time it opens', async () => {
    const { setVisible } = renderDrawer()
    await press('Spam')
    expect(screen.queryByText('Why are you reporting this?')).not.toBeInTheDocument()

    setVisible(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    setVisible(true)
    expect(screen.getByText('Why are you reporting this?')).toBeInTheDocument()
  })

  it('shows an error, and can still be closed, when the report types fail to load', async () => {
    useLazyLoadQuery.mockImplementation(() => {
      throw new Error('Network request failed')
    })
    const { onClose } = renderDrawer()

    expect(
      screen.getByText('The report options could not be loaded. Please try again.'),
    ).toBeInTheDocument()

    await press('Close')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
