export interface ProfileActionsProps {
  profileId: string
  name?: string | null
  image?: string | null
  /** `urlPath.path` of the profile, used for the share link. */
  path?: string | null
  isOwnProfile: boolean
  isFollowedByMe?: boolean | null
  isBlockedByMe?: boolean | null
}
