# Change password across auth strategies

## Overview

The settings > credentials > password form changes the current user's password. The form, its validation schema and the `useChangePassword` hook are shared. Only the request the strategy sends, and what happens to the session afterwards, differ per strategy:

- **Allauth mode**: `AllauthStrategy.changePassword` calls allauth headless.
- **JWT mode** (SimpleJWT, the default strategy): `JwtStrategy.changePassword` calls the legacy REST endpoint `/v1/users/change-password`, as master did.

The expired-password flow is not part of this switch. It stays on `/v1/change-expired-password` under both strategies.

## Endpoints per strategy

|               | Allauth mode                                                                                      | JWT mode                           | Expired-password flow         |
| ------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------- |
| Frontend path | `/_allauth/app/v1/account/password/change`                                                        | `/users/change-password`           | `/change-expired-password`    |
| Backend mount | `/v1/_allauth/app/v1/account/password/change` (also `/browser/`)                                  | `/v1/users/change-password`        | `/v1/change-expired-password` |
| Request body  | `{current_password, new_password}`                                                                | `{current_password, new_password}` | token + new password          |
| Success       | 200, body `meta` carries a fresh `access_token`, `refresh_token` and `session_token` (app client) | 200                                | 200                           |
| Field errors  | 400 `{errors: [{param, code, message}]}`                                                          | 400 DRF field dict                 | DRF                           |
| Other errors  | allauth `errors[]` without `param`                                                                | DRF `detail` / `non_field_errors`  | DRF                           |

Error mapping on the frontend (`AuthError`): allauth `errors[].param` and DRF field keys both become camelCase `fieldErrors` (`currentPassword`, `newPassword`). DRF `detail` and `non_field_errors` become the error message. Field errors render inline on the form only; other errors render as a toast.

Notes on the allauth route:

- The app route is wrapped by `AppChangePasswordView` (`baseapp_auth/allauth/headless_views.py`). The browser client route is not wrapped and keeps its cookie session.
- `ACCOUNT_LOGOUT_ON_PASSWORD_CHANGE` is left at its default (False).

## Password policy

- `AccountAdapter.clean_password` first runs the database `PasswordValidation` rules, then allauth's own validation, which adds a **minimum length of 6**.
- This adapter is shared, so **signup and password reset are affected too**, not only change password.
- The legacy endpoint uses only the database rules.
- The frontend schema (shared by all forms using it) requires the regex rule (lower, upper, digit, special character, 10+ characters), a matching confirmation, and that the new password **differs from the current one**. Through the package, the "differs" rule also applies to the expired-password form and to mobile. The required message for the current password is the generic "This field is required."

## Session effects per strategy

**Allauth mode (app client)**

- allauth's `update_session_auth_hash` cycles the session key, which invalidates the caller's old JWT pair (the JWT `sid` goes stale).
- `AppChangePasswordView` therefore mints a new access/refresh/session token trio from the configured token strategy and returns it in `meta`.
- The frontend stores it through the shared session storage `write` (the same path the refresh flow uses) and reports `sessionEnded: false`, so the caller stays logged in. If `meta` carries no access token (an older backend without the wrapped view), the tokens held are already dead: nothing is written, the rotated session is logged out, and the strategy reports `sessionEnded: true`, so `useChangePassword` clears the local session and the user logs in again with the new password.
- Other sessions die at their next JWT refresh: `HEADLESS_JWT_STATEFUL_VALIDATION_ENABLED=True` makes refresh check the auth hash. Until then their already-issued access tokens stay valid for up to the access-token lifetime. Tests: `test_other_session_refresh_rejected_after_change` and `test_session_survives_change` in `baseapp_auth/tests/integration/test_allauth_change_password.py`, and `test_change_password_with_allauth_jwt_rejects_other_session` in `test_users.py::TestUsersChangePassword`.
- Limitation: if another request on the same client hits a 401 and starts a token refresh with the old refresh token while the change is in flight, that refresh fails and clears the session, including the newly written tokens. The user is then logged out despite a successful change. The window is the change request's round trip.

**Allauth mode (browser client)**: unchanged; the cookie session survives the change.

**JWT mode: endpoint `/v1/users/change-password`**

- Called with a SimpleJWT token: unchanged, all tokens stay valid.
- Called with an allauth JWT: `refresh_allauth_session_hash` (`baseapp_auth/allauth/sessions.py`) updates the session hash in place, without cycling the session, so the caller's tokens keep working and other sessions are invalidated at refresh. It relies on allauth's internal `get_token_session`, which is a risk on allauth upgrades. A test pins it.

## Users without a usable password (limitation)

Users who signed up only through a social provider (for example Google) have no usable password. Allauth's change-password route does not apply to them (it expects the current password), and this story adds no "set password" flow. They need the password reset flow to create one. Not solved here.

## How each mode was verified

- Backend tests (`baseapp_auth/tests/integration/test_allauth_change_password.py` and `test_users.py::TestUsersChangePassword`): allauth native endpoint (success, wrong current password, DB rule applied, session survival, token trio in `meta`), and the legacy endpoint with SimpleJWT and with an allauth JWT.
- Frontend tests (`modules/auth-strategy/__tests__/change-password.test.ts`, the `AllauthStrategy` and `JwtStrategy` contract tests, `useChangePassword/__tests__/useChangePassword.test.tsx` and the web `PasswordCard/__tests__/PasswordCard.pw.ts`): both strategies' `changePassword`, error mapping to `AuthError`, the hook and the form (inline errors, toast, inputs kept, double submit).
- Real-browser E2E before the rebase: headless Chromium against the real dev backend (`settings.dev_docker`, app client with Bearer) and `pnpm dev` web, in allauth mode.

| Flow                                                                                                                                    | Result |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Success, then logout, old password fails, new password logs in                                                                          | pass   |
| Weak password that passes the regex but fails a DB rule (min length 14): inline error, inputs kept                                      | pass   |
| Wrong current password: 400 and inline error on the current-password field only (no toast), inputs kept                                 | pass   |
| Backend 500 (forced via `page.route`): toast, inputs kept; resubmit after removing the route succeeds                                   | pass   |
| Session: after a change, wait past the access-token lifetime (20 s, dev-only override), navigate: still logged in, `tokens/refresh` 200 | pass   |

- Real-browser E2E after the rebase onto the JWT/AllAuth strategy work: Chromium against the local backend and `next dev`, once with `NEXT_PUBLIC_AUTH_STRATEGY=jwt` and once with `allauth`. Both modes passed every row below.

| Flow (both modes)                                                                                    | Result |
| ---------------------------------------------------------------------------------------------------- | ------ |
| Sign-out notice: shown under allauth ("signs you out on your other devices"), absent under jwt       | pass   |
| Client validation: weak, same as current, mismatched: message shown, submit disabled, values kept    | pass   |
| Wrong current password: inline error on Old Password, no toast, values kept                          | pass   |
| Server password rule (min length 14): inline error on New Password, no toast, values kept            | pass   |
| Backend 500 (forced via `page.route`): toast, values kept; retry succeeds                            | pass   |
| Success: toast, form cleared, still signed in after reload, stored refresh token still refreshes     | pass   |
| Old password no longer logs in, new password does                                                    | pass   |
| allauth only: another device's refresh token is rejected after the change; this device's still works | pass   |

- The no-fresh-token fallback (`sessionEnded: true`) cannot be produced by this backend, which always sends the pair; it is covered by the strategy and PasswordCard component tests.
- Screenshots: `docs/change-password/*.png`.

## Follow-ups

Out of scope for this story, recorded as follow-ups:

- **D15: set a first password for social-only users.** Users with no usable password cannot use change password (see the limitation above); they need a "set password" flow.
- **D16: the mobile screen.** This story is web only; mobile only inherits the shared package schema (including the "differs from current" rule).
- **D17: "Sign out of all devices".** Changing the password only ends other sessions at their next JWT refresh; there is no explicit sign-out-everywhere action.

## PR summary

- Add allauth change-password support: `AllauthStrategy.changePassword` posts to `/_allauth/app/v1/account/password/change`.
- Backend wraps the app-client route (`AppChangePasswordView`) so the session survives: it returns a fresh JWT trio, and the frontend stores it.
- Legacy `/v1/users/change-password` now keeps an allauth JWT valid by refreshing the session hash in place (`refresh_allauth_session_hash`).
- `AccountAdapter.clean_password` applies the DB `PasswordValidation` rules plus allauth's rules (min length 6); signup and reset are affected too.
- Shared form schema: new password must differ from the current one; the generic required message is used for the current password.
- Errors map to camelCase `AuthError.fieldErrors` (allauth `param` and DRF dicts) with `detail`/`non_field_errors` as the message.
- The expired-password flow is unchanged (`/v1/change-expired-password`); mobile is untouched apart from the shared package schema.
- JWT mode is unchanged: `JwtStrategy.changePassword` keeps master's endpoint and keeps the user logged in.
- Verified with backend and frontend tests plus a real-browser E2E in both modes.
