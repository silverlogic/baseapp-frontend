import { graphql } from 'react-relay'

/** The viewer's unread count, read by the native push manager to keep the icon badge in sync. */
export const UnreadNotificationsSyncQuery = graphql`
  query UnreadNotificationsSyncQuery {
    me {
      id
      notificationsUnreadCount
    }
  }
`
