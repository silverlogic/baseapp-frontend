type GraphQLErrorLike = {
  message?: unknown
  extensions?: { code?: unknown } | null
}

const UNAUTHORIZED_MESSAGE_PATTERNS = [
  /invalid token/i,
  /authentication credentials/i,
  /not authenticated/i,
  /signature has expired/i,
  // What the backend answers for a rejected JWT: "Given token not valid for any token type",
  // with "Token is expired" or "Token is invalid" and the `token_not_valid` code. Keep these
  // tied to tokens: a loose /expired/ or /invalid/ would refresh the session on unrelated errors.
  /token_not_valid/i,
  /token not valid/i,
  /token is (invalid|expired)/i,
]

const getErrors = (response: unknown): GraphQLErrorLike[] => {
  if (!response || typeof response !== 'object' || !('errors' in response)) return []

  const { errors } = response as { errors?: unknown }
  return Array.isArray(errors) ? (errors as GraphQLErrorLike[]) : []
}

/**
 * Tells whether a GraphQL response was refused because the access token is missing, invalid or
 * expired.
 *
 * GraphQL answers these with HTTP 200 and an `errors` entry, so the status code the REST clients
 * rely on says nothing here. This is what lets a Relay request ask for a session refresh.
 */
export const hasUnauthorizedGraphQLErrors = (response: unknown): boolean =>
  getErrors(response).some((error) => {
    const message = typeof error?.message === 'string' ? error.message : ''
    const code = error?.extensions?.code == null ? '' : String(error.extensions.code)

    return (
      code === 'UNAUTHENTICATED' ||
      UNAUTHORIZED_MESSAGE_PATTERNS.some((pattern) => pattern.test(message))
    )
  })
