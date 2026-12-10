import { graphql } from 'react-relay'

/**
 * Loads the profile a push notification targets, shaped like `MinimalProfile`, before
 * switching to it. `profile` is null when the viewer cannot see it; `canUse` (the backend's
 * `use_profile`: owner or active member) says whether the viewer may act as it — a public
 * profile is visible to everyone but usable only by its owner and members.
 */
export const PushTargetProfileQuery = graphql`
  query PushTargetProfileQuery($id: ID!) {
    profile(id: $id) {
      id
      name
      image(width: 100, height: 100)
      urlPath {
        path
      }
      canUse: hasPerm(perm: "use")
    }
  }
`
