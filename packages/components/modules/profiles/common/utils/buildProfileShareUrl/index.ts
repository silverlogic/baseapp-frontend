/**
 * The address to share for a profile path, built from the app's public base URL. Tolerates a
 * trailing slash on the base and a missing leading slash on the path; with an empty base the
 * path itself is returned so the share text is never blank.
 */
export const buildProfileShareUrl = (baseUrl: string | undefined | null, path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const normalizedBase = (baseUrl ?? '').trim().replace(/\/+$/, '')
  return `${normalizedBase}${normalizedPath}`
}
