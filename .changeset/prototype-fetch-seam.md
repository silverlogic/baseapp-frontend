---
'@baseapp-frontend/utils': minor
---

Add a prototype fetch seam: `registerPrototypeFetch()` lets an app (e.g. a no-backend prototype app) answer the REST API locally. When a handler is registered, `baseAppFetch` and `getAccessToken` (token refresh) send their requests to it, with the API path instead of a full URL and the requested base URL as context; auth headers, token refresh, key casing and error handling are unchanged. When none is registered, behaviour is unchanged. The seam is off unless the app is built with `env: { BASEAPP_PROTOTYPE: 'true' }` in its `next.config`: Next.js inlines the value, so in any other app nothing (including a script injected into the page) can register one.
