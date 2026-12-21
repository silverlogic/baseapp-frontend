---
'@baseapp-frontend/graphql': minor
---

Add a prototype network seam: `registerPrototypeNetwork()` lets an app (e.g. a no-backend prototype app) answer GraphQL in-process. When a network is registered, `httpFetch` and subscriptions go through it; when none is registered, behaviour is unchanged. The seam is off unless the app is built with `env: { BASEAPP_PROTOTYPE: 'true' }` in its `next.config`: Next.js inlines the value, so in any other app nothing (including a script injected into the page) can register one.
