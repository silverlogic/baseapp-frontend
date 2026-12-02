import { FC, startTransition } from 'react'

import { Box } from '@mui/material'
import { useRouter } from 'next/navigation'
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
  refetchNotifications,
  NotificationItemRenderer = DefaultNotificationItemRenderer,
  NotificationItemRendererProps = {},
}) => {
  const notification = useFragment(NotificationItemFragment, notificationRef)

  const [commitMutation] = useNotificationsMarkAsRead()
  const router = useRouter()

  const markAsRead = () => {
    if (notification.unread) {
      commitMutation({
        variables: {
          input: {
            read: true,
            notificationIds: [notification.id],
          },
        },
        onCompleted: () => {
          startTransition(() => {
            refetchNotifications?.()
          })
        },
      })
    }

    const href = resolveNotificationHref(notification.data?.notification_url)
    if (href) {
      router.push(href)
    }
  }

  return (
    <Box
      onClick={markAsRead}
      sx={{
        cursor: 'pointer',
      }}
    >
      <NotificationItemRenderer notification={notification} {...NotificationItemRendererProps} />
    </Box>
  )
}

export default NotificationItem
