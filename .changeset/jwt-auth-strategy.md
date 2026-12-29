---
'@baseapp-frontend/authentication': minor
'@baseapp-frontend/utils': minor
---

SimpleJWT stays available, and is the default: the `jwt` auth strategy reproduces the login, MFA code step, sign-up, password flows, pre-auth, token refresh and local logout apps built before AllAuth use, reading the user and profile from the access token. AllAuth is selected with `NEXT_PUBLIC_AUTH_STRATEGY=allauth` (web) or `EXPO_PUBLIC_AUTH_STRATEGY=allauth` (React Native); unset or empty means `jwt`. Token refresh follows the active strategy (`/auth/refresh` with `{ refresh }`, or the AllAuth endpoint). Completing `useLogin`'s MFA code step now sets the session user and the current profile, as before AllAuth.

`getUser`, `getUserSSR` and `useJWTUser` are exported again, for apps built before AllAuth, and work under either strategy: `getUserSSR` returns `getServerSession()`'s user, `useJWTUser` is `useCurrentUser`, and `getUser` reads the access token's claims under `jwt` and the stored user under `allauth`. All three are deprecated; `accessKeyName` is accepted and ignored except by `getUser` under `jwt`.

`useLogin` keeps its contract from before AllAuth: `loginOptions.onSuccess` and `mutation.data` receive the backend's own answer again, and a custom `ApiClass` is used again under `jwt` (`JwtStrategy.loginWith`). The strategy-neutral result moves to the new `loginOptions.onAuthResult`. `accessKeyName` and `refreshKeyName` are still accepted, and ignored with a warning.
