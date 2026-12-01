import { act, renderHook } from '@baseapp-frontend/test'

import { vi } from 'vitest'

import { REPORT_STEPS } from '../../../constants'
import useReportFlow from '../index'

type MutationConfig = {
  variables: { input: Record<string, unknown> }
  onCompleted: (response: unknown, errors: unknown[] | null) => void
  onError: (error: Error) => void
}

const { useLazyLoadQuery, commitMutation, mutationState } = vi.hoisted(() => ({
  useLazyLoadQuery: vi.fn(),
  commitMutation: vi.fn(),
  mutationState: { isInFlight: false },
}))

// The Relay boundary: the report types query and the create mutation.
vi.mock('react-relay', () => ({ useLazyLoadQuery }))
vi.mock('../../../graphql/queries/ReportTypeList', () => ({ ReportTypeListQuery: {} }))
vi.mock('../../../graphql/mutations/ReportCreate', () => ({
  useReportCreateMutation: () => [commitMutation, mutationState.isInFlight],
}))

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

const setup = (targetId: string | undefined = COMMENT_ID) => {
  const onClose = vi.fn()
  const { result } = renderHook(() => useReportFlow({ targetId, onClose }))
  const reportTypeByKey = (key: string) =>
    result.current.reportTypes.find((reportType) => reportType.key === key)!
  const lastMutation = () => commitMutation.mock.calls.at(-1)![0] as MutationConfig

  return { onClose, result, reportTypeByKey, lastMutation }
}

describe('useReportFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mutationState.isInFlight = false
    // Deliberately out of order, with an empty edge: the flow sorts by key, keeps the
    // catch-all type last and skips edges without a node.
    useLazyLoadQuery.mockReturnValue({
      allReportTypes: {
        edges: [
          reportTypeEdge('other', 'Other'),
          reportTypeEdge('spam', 'Spam'),
          null,
          reportTypeEdge('fake', 'Fake', ['Scam']),
        ],
      },
    })
  })

  it('asks for the top-level report types available to the target', () => {
    setup()

    expect(useLazyLoadQuery).toHaveBeenCalledWith(expect.anything(), {
      topLevelOnly: true,
      targetObjectId: COMMENT_ID,
    })
  })

  it('starts on the type step with the types sorted and the catch-all one last', () => {
    const { result } = setup()

    expect(result.current.currentStep).toBe(REPORT_STEPS.report)
    expect(result.current.reportTypes.map((reportType) => reportType.label)).toEqual([
      'Fake',
      'Spam',
      'Other',
    ])
  })

  it('offers no types when the backend returns none', () => {
    useLazyLoadQuery.mockReturnValue({ allReportTypes: null })

    expect(setup().result.current.reportTypes).toEqual([])
  })

  it('goes straight to the text step for a type without sub-types', () => {
    const { result, reportTypeByKey } = setup()

    act(() => result.current.selectReportType(reportTypeByKey('spam')))

    expect(result.current.reportType?.label).toBe('Spam')
    expect(result.current.subTypes).toEqual([])
    expect(result.current.currentStep).toBe(REPORT_STEPS.text)
  })

  it('goes through the sub-types of a type that has them', () => {
    const { result, reportTypeByKey } = setup()

    act(() => result.current.selectReportType(reportTypeByKey('fake')))

    expect(result.current.currentStep).toBe(REPORT_STEPS.subTypes)
    expect(result.current.subTypes.map((subType) => subType.label)).toEqual(['Scam'])

    act(() => result.current.selectReportSubType(result.current.subTypes[0]))

    expect(result.current.reportSubType?.label).toBe('Scam')
    expect(result.current.currentStep).toBe(REPORT_STEPS.text)
  })

  it('skips the sub-type step when none of the sub-type edges has a node', () => {
    useLazyLoadQuery.mockReturnValue({
      allReportTypes: {
        edges: [
          {
            node: {
              ...reportTypeEdge('fake', 'Fake').node,
              subTypes: { edges: [null, { node: null }] },
            },
          },
        ],
      },
    })
    const { result, reportTypeByKey } = setup()

    act(() => result.current.selectReportType(reportTypeByKey('fake')))

    expect(result.current.subTypes).toEqual([])
    expect(result.current.currentStep).toBe(REPORT_STEPS.text)
  })

  it('creates the report for the target without requiring a description', () => {
    const { onClose, result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('spam')))

    act(() => result.current.submitReport())

    expect(commitMutation).toHaveBeenCalledTimes(1)
    expect(lastMutation().variables).toEqual({
      input: { targetObjectId: COMMENT_ID, reportTypeId: 'type-spam', reportSubject: '' },
    })

    act(() => lastMutation().onCompleted({ reportCreate: { errors: null } }, null))

    expect(result.current.currentStep).toBe(REPORT_STEPS.confirmation)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('sends the description when there is one', () => {
    const { result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('spam')))
    act(() => result.current.setReportText('Repeated advertising'))

    act(() => result.current.submitReport())

    expect(lastMutation().variables.input.reportSubject).toBe('Repeated advertising')
  })

  it('reports the selected sub-type rather than its parent type', () => {
    const { result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('fake')))
    act(() => result.current.selectReportSubType(result.current.subTypes[0]))

    act(() => result.current.submitReport())

    expect(lastMutation().variables.input.reportTypeId).toBe('subtype-Scam')
  })

  it('reports the parent type again when the user goes back and picks a type without sub-types', () => {
    const { result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('fake')))
    act(() => result.current.selectReportSubType(result.current.subTypes[0]))
    act(() => result.current.selectReportType(reportTypeByKey('spam')))

    act(() => result.current.submitReport())

    expect(lastMutation().variables.input.reportTypeId).toBe('type-spam')
  })

  it('closes when the backend rejects the report, keeping the step while it animates out', () => {
    const { onClose, result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('spam')))
    act(() => result.current.submitReport())

    act(() =>
      lastMutation().onCompleted(
        { reportCreate: { errors: [{ field: 'targetObjectId', messages: ['Not allowed'] }] } },
        null,
      ),
    )

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(result.current.currentStep).toBe(REPORT_STEPS.text)
  })

  it('closes when the request fails', () => {
    const { onClose, result, reportTypeByKey, lastMutation } = setup()
    act(() => result.current.selectReportType(reportTypeByKey('spam')))
    act(() => result.current.submitReport())

    act(() => lastMutation().onError(new Error('Network request failed')))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(result.current.currentStep).toBe(REPORT_STEPS.text)
  })

  it('does not submit without a report type, without a target or while already submitting', () => {
    const withoutType = setup()
    act(() => withoutType.result.current.submitReport())

    const withoutTarget = setup('')
    act(() => withoutTarget.result.current.selectReportType(withoutTarget.reportTypeByKey('spam')))
    act(() => withoutTarget.result.current.submitReport())

    mutationState.isInFlight = true
    const submitting = setup()
    act(() => submitting.result.current.selectReportType(submitting.reportTypeByKey('spam')))
    act(() => submitting.result.current.submitReport())

    expect(commitMutation).not.toHaveBeenCalled()
  })
})
