---
'@baseapp-frontend/utils': patch
---

On iOS and Android, requests now carry the device's language when the user hasn't saved one, so the
API answers in the language the app shows. Before, `baseAppFetch` and `createAxiosInstance` sent
`Accept-Language` only for a saved language, and React Native sends none on its own (unlike a
browser), so a server with `LocaleMiddleware` answered in its default language while the app followed
the device's.

- New `getDeviceAcceptLanguage()` (`@baseapp-frontend/utils/functions/language/getDeviceAcceptLanguage`):
  the device's preferred languages from `expo-localization` as an `Accept-Language` value, most
  preferred first (`pt-BR, en-US;q=0.9`). Read on every call, so a change of the system or per-app
  language applies to the next request. `undefined` on the web and on the server.
- `baseAppFetch`: on native, without a saved language, sends the device's languages. A saved language
  still wins, and an `Accept-Language` passed in `headers` is kept.
- `createAxiosInstance`: on native it now reads the saved language with `getLanguage` (the secure
  store; it used to read only the cookie, which native doesn't have), else the device's languages,
  keeping an `Accept-Language` the request already has.
- The web is unchanged: the language cookie when set, otherwise the browser's own header.
- `@baseapp-frontend/utils` now depends on `expo-localization`.
