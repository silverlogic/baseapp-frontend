import { ComponentWithProviders, renderHook, waitFor } from '@baseapp-frontend/test'

import { z } from 'zod'

import { withAuthenticationTestProviders } from '../../../tests/utils'
import useChangePassword from '../index'

const mockChangePassword = vi.fn()
const mockClear = vi.fn().mockResolvedValue(undefined)

vi.mock('../../../auth-strategy/factory', async () => ({
  getActiveAuthModule: () => ({
    strategy: {
      changePassword: mockChangePassword,
    },
  }),
}))
vi.mock('../../../../session/client', async () => ({
  getSessionService: () => ({
    clear: mockClear,
  }),
}))

describe('useChangePassword', () => {
  const currentPassword = '1234'
  const password = 'abcABC@123456'

  afterEach(() => {
    mockChangePassword.mockReset()
    mockClear.mockClear()
  })

  test('drops the local session when the strategy reports it ended, before onSuccess runs', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: true })
    const onSuccess = vi.fn()

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
          options: { onSuccess },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockClear).toHaveBeenCalledWith('password_changed')
    expect(onSuccess).toHaveBeenCalledWith({ sessionEnded: true }, expect.anything(), undefined)
    expect(mockClear.mock.invocationCallOrder[0]).toBeLessThan(
      onSuccess.mock.invocationCallOrder[0]!,
    )
  })

  test('keeps the local session when the strategy reports it still valid', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: false })

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockChangePassword).toHaveBeenCalled()
    expect(mockClear).not.toHaveBeenCalled()
  })

  test('keeps the local session and shows the error on the field when the change is rejected', async () => {
    mockChangePassword.mockRejectedValueOnce({
      code: 'enter_current_password',
      message: 'Please type your current password.',
      fieldErrors: { currentPassword: ['Please type your current password.'] },
    })

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockClear).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(result.current.form.getFieldState('currentPassword').error?.message).toBe(
        'Please type your current password.',
      ),
    )
  })

  test('should call strategy.changePassword and run onSuccess', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: false })

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
          options: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockChangePassword).toHaveBeenCalledWith({
      currentPassword,
      newPassword: password,
      token: undefined,
    })
    expect(hasOnSuccessRan).toBe(true)
  })

  test('should run onError when strategy rejects', async () => {
    mockChangePassword.mockRejectedValueOnce({
      code: 'validation_error',
      message: 'Wrong password',
    })

    let hasOnErrorRan = false

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
          options: {
            onError: () => {
              hasOnErrorRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(hasOnErrorRan).toBe(true)
  })

  test('should not submit when newPassword and confirmNewPassword are different', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: false })

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: `${password}different`,
          },
          options: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(hasOnSuccessRan).toBe(false)
  })

  test('should allow custom defaultValues and validationSchema', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: false })

    const customDefaultValues = {
      currentPassword: '1234',
      newPassword: '12345',
      confirmNewPassword: '123456',
    }

    const customValidationSchema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(1),
      confirmNewPassword: z.string().min(1),
    })

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useChangePassword({
          defaultValues: customDefaultValues,
          validationSchema: customValidationSchema,
          options: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(hasOnSuccessRan).toBe(true)
  })
})

describe('useChangePassword with token for expired passwords', () => {
  const currentPassword = '1234'
  const password = 'abcABC@123456'
  const token = 'fake-token'

  afterEach(() => {
    mockChangePassword.mockReset()
  })

  test('should pass token to strategy.changePassword', async () => {
    mockChangePassword.mockResolvedValueOnce({ sessionEnded: false })

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useChangePassword({
          token,
          defaultValues: {
            currentPassword,
            newPassword: password,
            confirmNewPassword: password,
          },
          options: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockChangePassword).toHaveBeenCalledWith({
      currentPassword,
      newPassword: password,
      token,
    })
    expect(hasOnSuccessRan).toBe(true)
  })
})
