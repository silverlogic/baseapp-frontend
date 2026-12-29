---
'@baseapp-frontend/authentication': minor
'@baseapp-frontend/utils': minor
---

SimpleJWT stays available, and is the default: the `jwt` auth strategy reproduces the login, MFA code step, sign-up, password flows, pre-auth, token refresh and local logout apps built before AllAuth use, reading the user and profile from the access token. AllAuth is selected with `NEXT_PUBLIC_AUTH_STRATEGY=allauth` (web) or `EXPO_PUBLIC_AUTH_STRATEGY=allauth` (React Native); unset or empty means `jwt`. Token refresh follows the active strategy (`/auth/refresh` with `{ refresh }`, or the AllAuth endpoint). Completing `useLogin`'s MFA code step now sets the session user and the current profile, as before AllAuth.
