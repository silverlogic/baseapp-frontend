import type { AllAuthError, AllAuthLoginResponse, AllAuthResponse } from '../../../types/allauth'
import { parseErrorPayload, toCamelCase } from '../../auth-strategy/base/drf-errors'

const GENERIC_LOGIN_ERROR_MESSAGE = 'Invalid email or password.'
const DEFAULT_ERROR_MESSAGE = 'Something went wrong.'

export function isAllAuthPasswordChangeRedirect(
  response: AllAuthLoginResponse | { redirectUrl?: string },
): response is { redirectUrl: string } {
  return 'redirectUrl' in response && typeof response.redirectUrl === 'string'
}

export function parseAllAuthErrorPayload(error: unknown): AllAuthResponse | null {
  return parseErrorPayload(error) as AllAuthResponse | null
}

// Allauth names the offending field in snake_case (`current_password`), as a value, so the fetch
// layer's key camelization never reaches it. Forms name their fields in camelCase.
export function mapAllAuthErrorsToFields(errors: AllAuthError[]): Record<string, string[]> {
  return errors.reduce(
    (accumulator, current) => {
      const fieldKey = current.param ? toCamelCase(current.param) : 'detail'
      const message =
        current.code === 'email_password_mismatch'
          ? GENERIC_LOGIN_ERROR_MESSAGE
          : current.message || DEFAULT_ERROR_MESSAGE

      accumulator[fieldKey] ??= []

      accumulator[fieldKey].push(message)
      return accumulator
    },
    {} as Record<string, string[]>,
  )
}
