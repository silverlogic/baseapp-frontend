import { FC, KeyboardEvent, startTransition } from 'react'

import { Box } from '@mui/material'
import Link from 'next/link'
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

  const markAsRead = () => {
    if (!notification.unread) return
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
  const content = (
    <NotificationItemRenderer notification={notification} {...NotificationItemRendererProps} />
  )

  if (href) {
    return (
      <Box
        component={Link}
        href={href}
        onClick={markAsRead}
        sx={{ display: 'block', color: 'inherit', textDecoration: 'none' }}
      >
        {content}
      </Box>
    )
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    markAsRead()
  }

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={markAsRead}
      onKeyDown={handleKeyDown}
      sx={{ cursor: 'pointer' }}
    >
      {content}
    </Box>
  )
}

export default NotificationItem
