'use client'

import { FC, Suspense, useState } from 'react'

import { Badge } from '@baseapp-frontend/design-system/components/native/badges'
import { BellIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { useFragment, useLazyLoadQuery } from 'react-relay'

import { NotificationUserMenuFragment$key } from '../../../../__generated__/NotificationUserMenuFragment.graphql'
import { NotificationsPopoverQuery as NotificationsPopoverQueryType } from '../../../../__generated__/NotificationsPopoverQuery.graphql'
import ErrorBoundary from '../../../__shared__/native/ErrorBoundary'
import {
  NotificationUserMenuFragment,
  NotificationsPopoverQuery,
  useNotificationsSubscription,
} from '../../common'
import FailedBell from './FailedBell'
import { BellWithBadgeProps, NotificationBellWithBadgeProps } from './types'

const NotificationBellWithBadge: FC<BellWithBadgeProps> = ({ isActive = false, fetchKey }) => {
  const { me } = useLazyLoadQuery<NotificationsPopoverQueryType>(
    NotificationsPopoverQuery,
    {},
    { fetchPolicy: 'store-and-network', fetchKey },
  )

  const user = useFragment<NotificationUserMenuFragment$key>(NotificationUserMenuFragment, me)

  useNotificationsSubscription(user?.id)

  return (
    <View>
      <BellIcon width="24" height="24" isActive={isActive} />
      {!!user?.notificationsUnreadCount && (
        <Badge>{user.notificationsUnreadCount > 99 ? '99+' : user.notificationsUnreadCount}</Badge>
      )}
    </View>
  )
}

/** The bell sits in the tab bar, so a failed request must not take the tabs down with it. */
const GuardedNotificationBellWithBadge: FC<NotificationBellWithBadgeProps> = (props) => {
  const { isActive } = props
  // Relay keeps a failed request for a while, so trying again needs a new key
  const [fetchKey, setFetchKey] = useState(() => Date.now())

  return (
    <ErrorBoundary
      key={fetchKey}
      fallback={<FailedBell isActive={isActive} onRetry={() => setFetchKey(Date.now())} />}
    >
      <Suspense fallback={<BellIcon width="24" height="24" isActive={isActive} />}>
        <NotificationBellWithBadge {...props} fetchKey={fetchKey} />
      </Suspense>
    </ErrorBoundary>
  )
}

export default GuardedNotificationBellWithBadge
