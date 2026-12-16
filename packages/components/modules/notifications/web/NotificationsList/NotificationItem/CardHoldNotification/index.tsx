import { FC, Suspense } from 'react'

import { formatRelativeTime } from '@baseapp-frontend/utils'

import { useLazyLoadQuery } from 'react-relay'

import { CardHoldNotificationQuery as CardHoldNotificationQueryType } from '../../../../../../__generated__/CardHoldNotificationQuery.graphql'
import { CardHoldStaffNotice as DefaultCardHoldStaffNotice } from '../../../../../payments/web'
import { CardHoldNotificationQuery } from '../../../../common'
import DefaultNotificationAvatar from '../Notification/NotificationAvatar'
import DefaultNotificationHeader from '../Notification/NotificationHeader'
import {
  NotificationContent as DefaultNotificationContent,
  NotificationRoot as DefaultNotificationRoot,
} from '../styled'
import { CardHoldNotificationProps, CardHoldStaffNoticeLoaderProps } from './types'

const CardHoldStaffNoticeLoader: FC<CardHoldStaffNoticeLoaderProps> = ({
  cardHoldId,
  CardHoldStaffNotice,
  CardHoldStaffNoticeProps,
}) => {
  const { node } = useLazyLoadQuery<CardHoldNotificationQueryType>(
    CardHoldNotificationQuery,
    { id: cardHoldId },
    { fetchPolicy: 'store-and-network' },
  )
  // eslint-disable-next-line no-underscore-dangle
  if (node?.__typename !== 'CardHold') return null
  return <CardHoldStaffNotice cardHold={node} {...CardHoldStaffNoticeProps} />
}

/**
 * A card hold that needs staff (`PAYMENTS.CARD_HOLD_FAILED`, `PAYMENTS.CARD_HOLD_PARTIALLY_PAID`):
 * the backend's sentence, then the hold's staff notice with whatever can still be done about it.
 * Once the hold is settled the notice renders nothing and the sentence stays.
 */
const CardHoldNotification: FC<CardHoldNotificationProps> = ({
  notification,
  NotificationRoot = DefaultNotificationRoot,
  NotificationContent = DefaultNotificationContent,
  NotificationAvatar = DefaultNotificationAvatar,
  NotificationAvatarProps = {},
  NotificationHeader = DefaultNotificationHeader,
  NotificationHeaderProps = {},
  CardHoldStaffNotice = DefaultCardHoldStaffNotice,
  CardHoldStaffNoticeProps = {},
}) => {
  const cardHoldId = notification.target?.id

  return (
    <NotificationRoot>
      <NotificationAvatar
        actorAvatar={notification.actor?.image ?? undefined}
        actorName={notification.actor?.name}
        {...NotificationAvatarProps}
      />
      <NotificationContent>
        <NotificationHeader
          message={notification.description ?? ''}
          timestamp={formatRelativeTime(notification.timestamp)}
          actorName={null}
          unread={notification.unread}
          {...NotificationHeaderProps}
        />
        {cardHoldId && (
          <Suspense fallback={null}>
            <CardHoldStaffNoticeLoader
              cardHoldId={cardHoldId}
              CardHoldStaffNotice={CardHoldStaffNotice}
              CardHoldStaffNoticeProps={CardHoldStaffNoticeProps}
            />
          </Suspense>
        )}
      </NotificationContent>
    </NotificationRoot>
  )
}

export default CardHoldNotification
