/**
 * The address to share for a profile path, built from the app's public base URL. Tolerates a
 * trailing slash on the base and a missing leading slash on the path; with an empty base the
 * path itself is returned so the share text is never blank.
 */
export const buildProfileShareUrl = (baseUrl: string | undefined | null, path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  let normalizedBase = (baseUrl ?? '').trim()
  // Trim trailing slashes without a `/\/+$/` regex, which CodeQL flags as polynomial on untrusted input.
  while (normalizedBase.endsWith('/')) normalizedBase = normalizedBase.slice(0, -1)
  return `${normalizedBase}${normalizedPath}`
}
