import { Share } from 'react-native'

import { buildProfileShareUrl } from '../../common'

/**
 * Opens the platform share sheet with the profile's public URL. The base is the web app's origin
 * (`EXPO_PUBLIC_APP_BASE_URL`, inlined by Metro like the other `EXPO_PUBLIC_*` reads in this
 * package); without it the path alone is shared.
 */
export const shareProfile = (path: string): Promise<unknown> =>
  Share.share({
    message: buildProfileShareUrl(process.env.EXPO_PUBLIC_APP_BASE_URL, path),
  })
