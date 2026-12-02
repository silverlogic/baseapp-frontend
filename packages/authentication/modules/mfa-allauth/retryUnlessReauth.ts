import { ReauthRequiredError } from '../../services/allauthMfa'

export const DEFAULT_QUERY_RETRIES = 3

/**
 * React Query retry predicate: a `ReauthRequiredError` is an expected state (the UI must ask for
 * the password), so it is never retried. Other errors keep the default 3 retries.
 */
export const retryUnlessReauth = (failureCount: number, error: Error) =>
  !(error instanceof ReauthRequiredError) && failureCount < DEFAULT_QUERY_RETRIES
