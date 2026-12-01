import { act, renderHook } from '@testing-library/react'
import { vi } from 'vitest'

import { REPORT_STEPS } from '../constants'
import useReportFlow from '../index'
import { ReportSubTypeNode, ReportTypeNode } from '../types'

const { commitMock, inFlightMock } = vi.hoisted(() => ({
  commitMock: vi.fn(),
  inFlightMock: { current: false },
}))

const subType = (id: string, key: string, label: string): ReportSubTypeNode => ({
  id,
  key,
  label,
  parentType: { id: 'ReportType:adult' },
})

const reportType = (
  id: string,
  key: string,
  label: string,
  subTypes: ReportSubTypeNode[] = [],
): ReportTypeNode => ({
  id,
  key,
  label,
  subTypes: { edges: subTypes.map((node) => ({ node })) },
})

const PORNOGRAPHY = subType('ReportType:porn', 'pornography', 'Pornography')
const ADULT = reportType('ReportType:adult', 'adult_content', 'Adult Content', [PORNOGRAPHY])
const OTHER = reportType('ReportType:other', 'other', 'Other')
const SCAM = reportType('ReportType:scam', 'scam', 'Scam or fraud')

vi.mock('react-relay', () => ({
  graphql: (strings: TemplateStringsArray) => strings.join(''),
  useLazyLoadQuery: () => ({
    allReportTypes: { edges: [{ node: OTHER }, { node: SCAM }, { node: ADULT }] },
  }),
}))

vi.mock('../../../graphql/mutations/ReportCreate', () => ({
  useReportCreateMutation: () => [commitMock, inFlightMock.current],
}))

const renderFlow = (onClose = vi.fn()) =>
  renderHook(() => useReportFlow({ targetId: 'Profile:zoe', onClose }))

describe('useReportFlow', () => {
  beforeEach(() => {
    commitMock.mockReset()
    inFlightMock.current = false
  })

  it('starts on the reasons step with "other" sorted last', () => {
    const { result } = renderFlow()

    expect(result.current.step).toBe(REPORT_STEPS.reasons)
    expect(result.current.reportTypes.map((type) => type.key)).toEqual([
      'adult_content',
      'scam',
      'other',
    ])
    expect(result.current.canSubmit).toBe(false)
  })

  it('goes reasons → sub-types → summary for a reason with sub-types, and submits the sub-type', () => {
    const { result } = renderFlow()

    act(() => result.current.selectReportType(ADULT))
    expect(result.current.step).toBe(REPORT_STEPS.subTypes)
    expect(result.current.subTypes).toEqual([PORNOGRAPHY])
    expect(result.current.canSubmit).toBe(false)

    act(() => result.current.selectReportSubType(PORNOGRAPHY))
    expect(result.current.step).toBe(REPORT_STEPS.summary)
    expect(result.current.canSubmit).toBe(true)

    act(() => result.current.submit())
    expect(commitMock).toHaveBeenCalledTimes(1)
    expect(commitMock.mock.calls[0][0].variables).toEqual({
      input: {
        reportSubject: '',
        reportTypeId: 'ReportType:porn',
        targetObjectId: 'Profile:zoe',
      },
    })
  })

  it('goes reasons → text for a reason without sub-types and requires text before submitting', () => {
    const { result } = renderFlow()

    act(() => result.current.selectReportType(OTHER))
    expect(result.current.step).toBe(REPORT_STEPS.text)
    expect(result.current.canSubmit).toBe(false)

    act(() => result.current.submit())
    expect(commitMock).not.toHaveBeenCalled()

    act(() => result.current.setReportText('  Spam account  '))
    expect(result.current.canSubmit).toBe(true)

    act(() => result.current.submit())
    expect(commitMock.mock.calls[0][0].variables.input).toEqual({
      reportSubject: 'Spam account',
      reportTypeId: 'ReportType:other',
      targetObjectId: 'Profile:zoe',
    })
  })

  it('walks back one step at a time and closes from the first step', () => {
    const onClose = vi.fn()
    const { result } = renderFlow(onClose)

    act(() => result.current.selectReportType(ADULT))
    act(() => result.current.selectReportSubType(PORNOGRAPHY))
    act(() => result.current.goBack())
    expect(result.current.step).toBe(REPORT_STEPS.subTypes)
    act(() => result.current.goBack())
    expect(result.current.step).toBe(REPORT_STEPS.reasons)
    expect(onClose).not.toHaveBeenCalled()

    act(() => result.current.goBack())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows the confirmation on success and closes on a failed submit', () => {
    const onClose = vi.fn()
    const { result } = renderFlow(onClose)

    act(() => result.current.selectReportType(OTHER))
    act(() => result.current.setReportText('Spam'))
    act(() => result.current.submit())
    act(() => commitMock.mock.calls[0][0].onCompleted({}, null))
    expect(result.current.step).toBe(REPORT_STEPS.confirmation)
    expect(onClose).not.toHaveBeenCalled()

    const { result: failing } = renderFlow(onClose)
    act(() => failing.current.selectReportType(OTHER))
    act(() => failing.current.setReportText('Spam'))
    act(() => failing.current.submit())
    act(() => commitMock.mock.calls[1][0].onCompleted({}, [{ message: 'duplicate' }]))
    expect(onClose).toHaveBeenCalledTimes(1)

    const { result: erroring } = renderFlow(onClose)
    act(() => erroring.current.selectReportType(OTHER))
    act(() => erroring.current.setReportText('Spam'))
    act(() => erroring.current.submit())
    act(() => commitMock.mock.calls[2][0].onError(new Error('Network down')))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('closes without a confirmation when the payload itself carries errors', () => {
    const onClose = vi.fn()
    const { result } = renderFlow(onClose)

    act(() => result.current.selectReportType(OTHER))
    act(() => result.current.setReportText('Spam'))
    act(() => result.current.submit())
    act(() =>
      commitMock.mock.calls[0][0].onCompleted(
        { reportCreate: { report: null, errors: [{ field: 'target', messages: ['rejected'] }] } },
        null,
      ),
    )

    expect(result.current.step).toBe(REPORT_STEPS.text)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('blocks submitting and stepping back while the mutation is in flight', () => {
    inFlightMock.current = true
    const onClose = vi.fn()
    const { result } = renderFlow(onClose)

    act(() => result.current.selectReportType(ADULT))
    act(() => result.current.selectReportSubType(PORNOGRAPHY))
    expect(result.current.canSubmit).toBe(false)

    act(() => result.current.goBack())
    expect(result.current.step).toBe(REPORT_STEPS.summary)
    expect(onClose).not.toHaveBeenCalled()
  })
})
