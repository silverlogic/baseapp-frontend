import type { GlobalWithPrototypeFetch, PrototypeFetch } from './types'

/**
 * Prototype fetch (Rock 1): lets an app answer the REST API without the backend.
 *
 * An app that wants it (e.g. `apps/prototype`) registers a handler once per runtime: on the server
 * before the first request, in the browser before the first call. `baseAppFetch` and
 * `getAccessToken` then send their request to the handler instead of `fetch`, with everything else
 * (auth header, token refresh, body and key casing, error handling) unchanged. It is off unless
 * the app is built with `NEXT_PUBLIC_BASEAPP_PROTOTYPE=true`: Next.js inlines that value at build
 * time, so in every other app `getPrototypeFetch` compiles to `undefined` and no script on the page
 * (a third-party tag, an extension, an XSS) can register a handler that would receive the API
 * requests and their tokens.
 */

// Kept on globalThis because Next.js compiles route handlers, Server Components and SSR into
// separate module graphs; a module-level variable would be a different instance in each.
const FETCH_KEY = Symbol.for('@baseapp-frontend/utils/prototype-fetch')

// Spelled out in full each time: Next.js only inlines a literal `process.env.NEXT_PUBLIC_*`.
export const registerPrototypeFetch = (handler: PrototypeFetch) => {
  if (process.env.NEXT_PUBLIC_BASEAPP_PROTOTYPE !== 'true') {
    throw new Error(
      'registerPrototypeFetch needs the app built with NEXT_PUBLIC_BASEAPP_PROTOTYPE=true.',
    )
  }
  ;(globalThis as GlobalWithPrototypeFetch)[FETCH_KEY] = handler
}

export const getPrototypeFetch = () =>
  process.env.NEXT_PUBLIC_BASEAPP_PROTOTYPE === 'true'
    ? (globalThis as GlobalWithPrototypeFetch)[FETCH_KEY]
    : undefined

export type * from './types'
