/**
 * Resolves a notification URL (in-app `data.notification_url` or push `extra.url`)
 * to an app-relative href, or `null` when it is not safely navigable.
 */
// Whitespace, backslashes and control characters (C0, DEL, C1) are never valid in an href.
const FORBIDDEN_CHARS = /[\s\\]|\p{Cc}/u
const ABSOLUTE_HTTP_URL = /^https?:\/\/[^/?#]+([/?#].*)?$/i
const SAFE_PATH = /^\/(?![/\\])/

export const resolveNotificationHref = (url: unknown): string | null => {
  if (typeof url !== 'string' || !url || FORBIDDEN_CHARS.test(url)) return null

  let result: string
  if (url.startsWith('/')) {
    result = url
  } else {
    const match = ABSOLUTE_HTTP_URL.exec(url)
    if (!match) return null
    const rest = match[1] ?? ''
    result = rest.startsWith('/') ? rest : `/${rest}`
  }

  const hashIndex = result.indexOf('#')
  if (hashIndex !== -1) result = result.slice(0, hashIndex)

  return SAFE_PATH.test(result) && !FORBIDDEN_CHARS.test(result) ? result : null
}

export const getNotificationProfileId = (data: unknown): string | null => {
  if (data && typeof data === 'object') {
    const profileId = (data as Record<string, unknown>).profile_id
    if (typeof profileId === 'string' && profileId) return profileId
  }
  return null
}
