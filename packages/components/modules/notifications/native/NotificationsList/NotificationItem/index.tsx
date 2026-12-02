import { FC } from 'react'

import { type Href, useRouter } from 'expo-router'
import { Pressable } from 'react-native'
import { useFragment } from 'react-relay'

import {
  NotificationItemFragment,
  resolveNotificationHref,
  useNotificationsMarkAsRead,
} from '../../../common'
import DefaultNotificationItemRenderer from './NotificationItemRenderer'
import { NotificationItemProps } from './types'

const NotificationItem: FC<NotificationItemProps> = ({
  notification: notificationRef,
  NotificationItemRenderer = DefaultNotificationItemRenderer,
  refetch,
}) => {
  const notification = useFragment(NotificationItemFragment, notificationRef)

  const [commitMutation] = useNotificationsMarkAsRead()
  const router = useRouter()

  const markAsRead = () => {
    if (notification.unread) {
      commitMutation({
        onCompleted: refetch,
        variables: {
          input: {
            read: true,
            notificationIds: [notification.id],
          },
        },
      })
    }

    const href = resolveNotificationHref(notification.data?.notification_url)
    if (href) {
      router.push(href as Href)
    }
  }

  return (
    <Pressable onPress={markAsRead}>
      <NotificationItemRenderer notification={notification} />
    </Pressable>
  )
}

export default NotificationItem
