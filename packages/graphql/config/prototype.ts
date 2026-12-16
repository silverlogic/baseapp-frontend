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
 * `websocketFetch` hand every operation to it. It is off unless the app's `next.config` sets
 * `env: { BASEAPP_PROTOTYPE: 'true' }`: Next.js inlines that value at build time, so in every other
 * app `getPrototypeNetwork` compiles to `undefined` and no script on the page (a third-party tag,
 * an extension, an XSS) can register a network that would see every operation.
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

// Spelled out in full each time: Next.js only inlines a literal `process.env.<key>`. Not a
// NEXT_PUBLIC_ variable on purpose: those can be set per deployment at runtime (apps/web replaces
// placeholders when the container starts); this one exists only in the prototype app's build.
export const registerPrototypeNetwork = (network: PrototypeNetwork) => {
  if (process.env.BASEAPP_PROTOTYPE !== 'true') {
    throw new Error(
      "registerPrototypeNetwork needs BASEAPP_PROTOTYPE: 'true' in the app's next.config env.",
    )
  }
  ;(globalThis as GlobalWithNetwork)[NETWORK_KEY] = network
}

// A block body, not `() => process.env…`: a bundler that defines `process.env` as an object literal
// (webpack's DefinePlugin with `'process.env': JSON.stringify({…})`) would turn a concise body into
// `() => {…}.BASEAPP_PROTOTYPE`, which parses as a function body and fails to load.
export const getPrototypeNetwork = () => {
  if (process.env.BASEAPP_PROTOTYPE !== 'true') return undefined
  return (globalThis as GlobalWithNetwork)[NETWORK_KEY]
}
