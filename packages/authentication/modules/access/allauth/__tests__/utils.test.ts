import type { AllAuthLoginResponse } from '../../../../types/allauth'
import { isAllAuthPasswordChangeRedirect, mapAllAuthErrorsToFields } from '../utils'

describe('isAllAuthPasswordChangeRedirect', () => {
  it('should return true when response has a redirectUrl string', () => {
    const response = { redirectUrl: '/change-password' }

    expect(isAllAuthPasswordChangeRedirect(response)).toBe(true)
  })

  it('should return false when response has no redirectUrl', () => {
    const response: AllAuthLoginResponse = {
      status: 200,
      meta: { accessToken: 'a', refreshToken: 'r', sessionToken: 's' },
      data: { user: { id: 1 } },
    }

    expect(isAllAuthPasswordChangeRedirect(response)).toBe(false)
  })

  it('should return false when redirectUrl is not a string', () => {
    const response: AllAuthLoginResponse = {
      status: 200,
      meta: { accessToken: 'a', refreshToken: 'r', sessionToken: 's' },
      data: { user: { id: 1 } },
    }

    expect(isAllAuthPasswordChangeRedirect(response)).toBe(false)
  })
})

describe('mapAllAuthErrorsToFields', () => {
  it('names fields the way forms do, in camelCase', () => {
    // The messages and params are the ones the backend answers a password change with.
    const fieldErrors = mapAllAuthErrorsToFields([
      {
        code: 'enter_current_password',
        param: 'current_password',
        message: 'Please type your current password.',
      },
      {
        code: 'password_too_short',
        param: 'new_password',
        message: 'This password is too short. It must contain at least 6 characters.',
      },
    ])

    expect(fieldErrors).toEqual({
      currentPassword: ['Please type your current password.'],
      newPassword: ['This password is too short. It must contain at least 6 characters.'],
    })
  })

  it('leaves single-word fields as they are', () => {
    expect(mapAllAuthErrorsToFields([{ param: 'email', message: 'Enter a valid email.' }])).toEqual(
      { email: ['Enter a valid email.'] },
    )
  })

  it('files errors without a field under detail', () => {
    expect(mapAllAuthErrorsToFields([{ message: 'Too many attempts.' }])).toEqual({
      detail: ['Too many attempts.'],
    })
  })

  it('never repeats the backend wording for a wrong email or password', () => {
    const fieldErrors = mapAllAuthErrorsToFields([
      { code: 'email_password_mismatch', param: 'password', message: 'backend wording' },
    ])

    expect(fieldErrors).toEqual({ password: ['Invalid email or password.'] })
  })
})
