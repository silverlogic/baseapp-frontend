import { hasUnauthorizedGraphQLErrors } from '..'

// Captured from the backend (allauth headless + SimpleJWT fallback) on a request made with an
// access token past its `exp`. The resolver raises a DRF exception, which graphene stringifies.
const EXPIRED_TOKEN_MESSAGE =
  "{'detail': ErrorDetail(string='Given token not valid for any token type', code='token_not_valid'), " +
  "'code': ErrorDetail(string='token_not_valid', code='token_not_valid'), 'messages': [{'token_class': " +
  "ErrorDetail(string='AccessToken', code='token_not_valid'), 'token_type': ErrorDetail(string='access', " +
  "code='token_not_valid'), 'message': ErrorDetail(string='Token is expired', code='token_not_valid')}]}"

// Same request with a token that was never valid.
const INVALID_TOKEN_MESSAGE = EXPIRED_TOKEN_MESSAGE.replace('Token is expired', 'Token is invalid')

const responseWith = (...errors: unknown[]) => ({ data: { me: null }, errors })

describe('hasUnauthorizedGraphQLErrors', () => {
  describe('what the backend sends for a rejected access token', () => {
    it('recognizes an expired token', () => {
      expect(
        hasUnauthorizedGraphQLErrors(
          responseWith({ message: EXPIRED_TOKEN_MESSAGE, extensions: null }),
        ),
      ).toBe(true)
    })

    it('recognizes a token that is not valid', () => {
      expect(
        hasUnauthorizedGraphQLErrors(
          responseWith({ message: INVALID_TOKEN_MESSAGE, extensions: null }),
        ),
      ).toBe(true)
    })

    it('finds it among other errors', () => {
      expect(
        hasUnauthorizedGraphQLErrors(
          responseWith({ message: 'Something else' }, { message: EXPIRED_TOKEN_MESSAGE }),
        ),
      ).toBe(true)
    })
  })

  describe('other ways a server reports it', () => {
    it.each([
      'Invalid token',
      'Authentication credentials were not provided.',
      'User is not authenticated',
      'Signature has expired',
    ])('recognizes the message "%s"', (message) => {
      expect(hasUnauthorizedGraphQLErrors(responseWith({ message }))).toBe(true)
    })

    it('recognizes the UNAUTHENTICATED extension code', () => {
      expect(
        hasUnauthorizedGraphQLErrors(
          responseWith({ message: 'Nope', extensions: { code: 'UNAUTHENTICATED' } }),
        ),
      ).toBe(true)
    })
  })

  describe('errors that must not start a session refresh', () => {
    it.each([
      'This invitation has expired',
      'Invalid email address',
      'You do not have permission to perform this action.',
      "Variable '$id' of required type 'ID!' was not provided.",
    ])('ignores "%s"', (message) => {
      expect(hasUnauthorizedGraphQLErrors(responseWith({ message }))).toBe(false)
    })

    it('ignores a response without errors', () => {
      expect(hasUnauthorizedGraphQLErrors({ data: { me: { id: '1' } } })).toBe(false)
      expect(hasUnauthorizedGraphQLErrors({ data: null, errors: [] })).toBe(false)
    })

    it('ignores anything that is not a GraphQL response', () => {
      expect(hasUnauthorizedGraphQLErrors(undefined)).toBe(false)
      expect(hasUnauthorizedGraphQLErrors(null)).toBe(false)
      expect(hasUnauthorizedGraphQLErrors('errors')).toBe(false)
      expect(hasUnauthorizedGraphQLErrors({ errors: 'not a list' })).toBe(false)
      expect(hasUnauthorizedGraphQLErrors(responseWith(null, { message: 42 }))).toBe(false)
    })
  })
})
