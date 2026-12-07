---
'@baseapp-frontend/authentication': minor
'@baseapp-frontend/utils': minor
---

Under the `allauth` strategy, changing the password keeps the user signed in on this device: the backend answers with a fresh token pair for the rotated session, and `AllauthStrategy.changePassword` stores it and reports `sessionEnded: false`. A backend that sends no fresh pair still ends the session, as before. Other devices are signed out at their next token refresh. The `jwt` strategy is unchanged.

The shared change-password schema now rejects a new password equal to the current one (new `passwordSameAsCurrent` message in `ZOD_MESSAGE`, with en, es and pt copy). `useChangePassword` resets the form after a successful change. Errors from the BaseApp endpoints the `allauth` strategy still calls (the expired-password flow) map to camelCase `fieldErrors`.
