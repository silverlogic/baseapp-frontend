import { FC, useEffect } from 'react'

import { useLazyLoadQuery } from 'react-relay'

import { UnreadNotificationsSyncQuery as UnreadNotificationsSyncQueryType } from '../../../../../../__generated__/UnreadNotificationsSyncQuery.graphql'
import { useNotificationsSubscription } from '../../../../common'
import { UnreadNotificationsSyncQuery } from '../../../../common/graphql/queries/UnreadNotificationsSync'
import { syncBadge } from '../../../utils/syncBadge'
import type { UnreadNotificationsSyncProps } from './types'

/** Keeps the icon badge in sync with the unread count and the notifications list live. */
const UnreadNotificationsSync: FC<UnreadNotificationsSyncProps> = ({ fetchKey }) => {
  const { me } = useLazyLoadQuery<UnreadNotificationsSyncQueryType>(
    UnreadNotificationsSyncQuery,
    {},
    { fetchPolicy: 'store-and-network', fetchKey },
  )

  // Relay node id: the connection id is keyed on it (same as NotificationBellWithBadge).
  useNotificationsSubscription(me?.id)

  const unreadCount = me?.notificationsUnreadCount
  useEffect(() => {
    // syncBadge logs its own failures and never rejects.
    syncBadge(unreadCount).catch(() => undefined)
  }, [unreadCount])

  return null
}

export default UnreadNotificationsSync
