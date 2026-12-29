import { graphql } from 'react-relay'

// Its own query rather than a `... on CardHold` spread in `NotificationItemFragment`: the backend
// registers `CardHold` only when card holds are enabled, and an unknown type there would fail the
// whole notifications query. This runs only for card hold notifications, which such a backend sends.
export const CardHoldNotificationQuery = graphql`
  query CardHoldNotificationQuery($id: ID!) {
    node(id: $id) {
      __typename
      ... on CardHold {
        ...CardHoldStaffNotice_cardHold
      }
    }
  }
`
