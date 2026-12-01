import { ReactNode, createElement } from 'react'

import { act, renderHook } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import { useBlockToggleMutation } from '../BlockToggle'

const { commitMutationMock, sendToastMock, sendMutationErrorToastMock } = vi.hoisted(() => ({
  commitMutationMock: vi.fn(),
  sendToastMock: vi.fn(),
  sendMutationErrorToastMock: vi.fn(),
}))

vi.mock('react-relay', () => ({
  graphql: (strings: TemplateStringsArray) => strings.join(''),
  useMutation: () => [commitMutationMock, false],
}))

vi.mock('@baseapp-frontend/utils', () => ({
  useNotification: () => ({
    sendToast: sendToastMock,
    sendMutationErrorToast: sendMutationErrorToastMock,
  }),
}))

const IntlWrapper = ({ children }: { children: ReactNode }) =>
  createElement(IntlProvider, { locale: 'en' }, children)

const renderBlockToggle = (targetName?: string) =>
  renderHook(() => useBlockToggleMutation({ targetName }), { wrapper: IntlWrapper })

const commitAndComplete = (
  result: { current: ReturnType<typeof useBlockToggleMutation> },
  response: unknown,
  errors: unknown = null,
) => {
  const onCompleted = vi.fn()
  act(() => {
    result.current[0]({ variables: { input: {} } as never, onCompleted })
  })
  const config = commitMutationMock.mock.calls.at(-1)![0]
  config.onCompleted(response, errors)
  return onCompleted
}

describe('useBlockToggleMutation', () => {
  beforeEach(() => {
    commitMutationMock.mockReset()
    sendToastMock.mockReset()
    sendMutationErrorToastMock.mockReset().mockReturnValue(undefined)
  })

  it('toasts "{name} is blocked" when the target ends up blocked', () => {
    const { result } = renderBlockToggle('Zoe Harris')
    const onCompleted = commitAndComplete(result, {
      blockToggle: { target: { isBlockedByMe: true }, errors: null },
    })

    expect(sendToastMock).toHaveBeenCalledWith('Zoe Harris is blocked', { type: 'info' })
    expect(onCompleted).toHaveBeenCalled()
  })

  it('toasts "{name} is unblocked" when the target ends up unblocked', () => {
    const { result } = renderBlockToggle('Zoe Harris')
    commitAndComplete(result, { blockToggle: { target: { isBlockedByMe: false }, errors: null } })

    expect(sendToastMock).toHaveBeenCalledWith('Zoe Harris is unblocked', { type: 'info' })
  })

  it('shows no state toast when the server returns no block state', () => {
    const { result } = renderBlockToggle('Zoe Harris')
    const onCompleted = commitAndComplete(result, { blockToggle: { target: null, errors: null } })
    commitAndComplete(result, { blockToggle: { target: { isBlockedByMe: null }, errors: null } })

    expect(sendToastMock).not.toHaveBeenCalled()
    expect(onCompleted).toHaveBeenCalled()
  })

  it('skips the success toast when the payload carries errors', () => {
    sendMutationErrorToastMock.mockReturnValue('Something went wrong')
    const { result } = renderBlockToggle('Zoe Harris')
    const payloadErrors = [{ field: 'target', messages: ['Something went wrong'] }]
    const onCompleted = commitAndComplete(result, {
      blockToggle: { target: { isBlockedByMe: false }, errors: payloadErrors },
    })

    expect(sendMutationErrorToastMock).toHaveBeenCalledWith(payloadErrors, null)
    expect(sendToastMock).not.toHaveBeenCalled()
    expect(onCompleted).toHaveBeenCalled()
  })

  it('toasts transport errors and forwards them to the caller', () => {
    const { result } = renderBlockToggle()
    const onError = vi.fn()
    act(() => {
      result.current[0]({ variables: { input: {} } as never, onError })
    })
    const config = commitMutationMock.mock.calls.at(-1)![0]
    config.onError(new Error('Network down'))

    expect(sendToastMock).toHaveBeenCalledWith('Network down', { type: 'error' })
    expect(onError).toHaveBeenCalled()
  })
})
