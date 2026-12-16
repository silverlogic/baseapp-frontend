import type {
  CacheConfig,
  GraphQLResponse,
  Observable,
  RequestParameters,
  UploadableMap,
  Variables,
} from 'relay-runtime'

/**
 * Prototype network (Rock 1): lets an app answer GraphQL without the backend.
 *
 * An app that wants it (e.g. `apps/prototype`) registers a network once per runtime: on the server
 * before the first request, in the browser before the first fetch. `httpFetch` and
 * `websocketFetch` hand every operation to it. It is off unless the app is built with
 * `NEXT_PUBLIC_BASEAPP_PROTOTYPE=true`: Next.js inlines that value at build time, so in every other
 * app `getPrototypeNetwork` compiles to `undefined` and no script on the page (a third-party tag, an
 * extension, an XSS) can register a network that would see every operation.
 */
export type PrototypeNetwork = {
  // Must resolve to plain, JSON-shaped objects, as if the response came over HTTP: Server
  // Components serialize it to the client.
  fetch: (
    request: RequestParameters,
    variables: Variables,
    cacheConfig?: CacheConfig,
    uploadables?: UploadableMap | null,
  ) => Promise<GraphQLResponse>
  subscribe?: (request: RequestParameters, variables: Variables) => Observable<GraphQLResponse>
}

// Kept on globalThis because Next.js compiles route handlers, Server Components and SSR into
// separate module graphs; a module-level variable would be a different instance in each.
const NETWORK_KEY = Symbol.for('@baseapp-frontend/graphql/prototype-network')

type GlobalWithNetwork = typeof globalThis & { [NETWORK_KEY]?: PrototypeNetwork }

// Spelled out in full each time: Next.js only inlines a literal `process.env.NEXT_PUBLIC_*`.
export const registerPrototypeNetwork = (network: PrototypeNetwork) => {
  if (process.env.NEXT_PUBLIC_BASEAPP_PROTOTYPE !== 'true') {
    throw new Error(
      'registerPrototypeNetwork needs the app built with NEXT_PUBLIC_BASEAPP_PROTOTYPE=true.',
    )
  }
  ;(globalThis as GlobalWithNetwork)[NETWORK_KEY] = network
}

export const getPrototypeNetwork = () =>
  process.env.NEXT_PUBLIC_BASEAPP_PROTOTYPE === 'true'
    ? (globalThis as GlobalWithNetwork)[NETWORK_KEY]
    : undefined
