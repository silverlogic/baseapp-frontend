/**
 * The device's preferred languages as an `Accept-Language` value. Native only: the
 * implementation is `index.native.ts`, which React Native's bundler picks on iOS and Android.
 *
 * On the web a browser already sends its own `Accept-Language`, and a server has no device, so
 * this file returns `undefined` and imports nothing: web bundlers never reach
 * `expo-localization`.
 */
export const getDeviceAcceptLanguage = (): string | undefined => undefined
