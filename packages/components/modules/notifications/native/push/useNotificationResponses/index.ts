import { useEffect, useRef } from 'react'

import { type MinimalProfile, useCurrentProfile } from '@baseapp-frontend/authentication'
import { setProfileExpoStorage } from '@baseapp-frontend/authentication/modules/profile/utils'
import { reconnectWebSocket } from '@baseapp-frontend/graphql'
import { useNotification } from '@baseapp-frontend/utils'

import * as Notifications from 'expo-notifications'
import { type Href, useRouter } from 'expo-router'
import { useIntl } from 'react-intl'
import { commitLocalUpdate, fetchQuery, useRelayEnvironment } from 'react-relay'
import type { Environment } from 'relay-runtime'

import { PushTargetProfileQuery as PushTargetProfileQueryType } from '../../../../../__generated__/PushTargetProfileQuery.graphql'
import {
  type PushExtra,
  PushTargetProfileQuery,
  parsePushExtra,
  shouldPresentForeground,
  useNotificationsMarkAsRead,
} from '../../../common'
import { openNotification } from '../../../common/utils/openNotification'
import type { FormatProfileSwitchedMessage } from '../../types'
import { getActiveChatRoomId } from '../../utils/activeChatRoom'
import { getPushData } from '../../utils/getPushData'
import { setPendingOpen, takePendingOpen } from '../../utils/pendingOpen'
import { getLastPushUserId } from '../../utils/registration'
import type { UseNotificationResponsesOptions } from './types'

const defaultFormatProfileSwitchedMessage: FormatProfileSwitchedMessage = (profile, intl) =>
  intl.formatMessage(
    {
      id: 'push.profileSwitched',
      description: 'Toast shown after opening a push switched the current profile',
      defaultMessage: 'Switched to {name}',
    },
    { name: profile.name ?? profile.urlPath ?? '' },
  )

const toAbsoluteImage = (image: string | null | undefined): string | null => {
  if (!image) return null
  if (image.startsWith('http')) return image
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.replace('/v1', '')
  return `${baseUrl}${image}`
}

const fetchTargetProfile = async (
  environment: Environment,
  id: string,
): Promise<MinimalProfile | null> => {
  const data = await fetchQuery<PushTargetProfileQueryType>(
    environment,
    PushTargetProfileQuery,
    { id },
    { fetchPolicy: 'network-only' },
  ).toPromise()
  const profile = data?.profile
  // A visible profile is not necessarily one the viewer may act as (public profiles).
  if (profile?.canUse !== true) return null
  return {
    id: profile.id,
    name: profile.name ?? null,
    image: toAbsoluteImage(profile.image),
    urlPath: profile.urlPath?.path ?? null,
  }
}

/**
 * Wires push presentation and taps. Must be mounted inside `RelayProvider`,
 * `CurrentProfileProvider` and `NotificationProvider`. `userId` is null when logged out; taps
 * received then are parked for the last registered user and opened once that user is back and
 * hydrated. `formatProfileSwitchedMessage` overrides the "Switched to {name}" toast.
 */
const useNotificationResponses = ({
  userId,
  isHydrated,
  formatProfileSwitchedMessage = defaultFormatProfileSwitchedMessage,
}: UseNotificationResponsesOptions): void => {
  const environment = useRelayEnvironment()
  const [commitMarkAsRead] = useNotificationsMarkAsRead()
  const router = useRouter()
  const { currentProfile, setCurrentProfile } = useCurrentProfile()
  const { sendToast } = useNotification()
  const intl = useIntl()
  const handledIds = useRef(new Set<string>())

  // Latest values for async callbacks registered once.
  const latest = useRef({
    userId,
    isHydrated,
    environment,
    router,
    currentProfile,
    setCurrentProfile,
    sendToast,
    intl,
    formatProfileSwitchedMessage,
    commitMarkAsRead,
  })
  latest.current = {
    userId,
    isHydrated,
    environment,
    router,
    currentProfile,
    setCurrentProfile,
    sendToast,
    intl,
    formatProfileSwitchedMessage,
    commitMarkAsRead,
  }

  const open = useRef((extra: PushExtra) => {
    const { current } = latest
    return openNotification(extra, {
      currentProfileId: current.currentProfile?.id ?? null,
      fetchProfile: (id) => fetchTargetProfile(current.environment, id),
      switchProfile: async (profile) => {
        current.setCurrentProfile(profile)
        await setProfileExpoStorage(profile)
        // Drop data fetched as the previous profile and rebind live subscriptions.
        commitLocalUpdate(current.environment, (store) => store.invalidateStore())
        reconnectWebSocket()
      },
      notifyProfileSwitched: (profile) =>
        current.sendToast(current.formatProfileSwitchedMessage(profile, current.intl)),
      markRead: (id) =>
        new Promise<void>((resolve, reject) => {
          current.commitMarkAsRead({
            variables: { input: { read: true, notificationIds: [id] } },
            onCompleted: (_, errors) =>
              errors?.length ? reject(new Error(errors[0]?.message)) : resolve(),
            onError: reject,
          })
        }),
      navigate: (href) => current.router.push(href as Href),
    })
  }).current

  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: (notification) => {
        const extra = parsePushExtra(getPushData(notification))
        const present = shouldPresentForeground(extra, getActiveChatRoomId())
        return Promise.resolve({
          shouldShowBanner: present,
          shouldShowList: present,
          shouldPlaySound: present,
          shouldSetBadge: false,
        })
      },
    })
    return () => Notifications.setNotificationHandler(null)
  }, [])

  useEffect(() => {
    let mounted = true

    const handleResponse = async (response: Notifications.NotificationResponse | null) => {
      if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return
      const { identifier } = response.notification.request
      if (handledIds.current.has(identifier)) return
      handledIds.current.add(identifier)
      try {
        Notifications.clearLastNotificationResponse()
      } catch {
        // Not available on every platform; the identifier set still dedupes.
      }

      const extra = parsePushExtra(getPushData(response.notification))
      const { current } = latest
      if (!current.userId) {
        setPendingOpen(extra, await getLastPushUserId())
        // The user may have hydrated during the await, after the consume effect ran.
        const { userId: latestUserId, isHydrated: latestHydrated } = latest.current
        const pending = latestUserId && latestHydrated ? takePendingOpen(latestUserId) : null
        if (pending) await open(pending)
      } else if (!current.isHydrated) {
        setPendingOpen(extra, current.userId)
      } else {
        await open(extra)
      }
    }

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      handleResponse(response).catch((error) => console.warn('[push] failed to open', error))
    })
    Notifications.getLastNotificationResponseAsync()
      .then((response) => (mounted ? handleResponse(response) : undefined))
      .catch((error) => console.warn('[push] failed to read last response', error))

    return () => {
      mounted = false
      subscription.remove()
    }
  }, [open])

  useEffect(() => {
    if (!userId || !isHydrated) return
    const pending = takePendingOpen(userId)
    if (pending) open(pending).catch((error) => console.warn('[push] failed to open', error))
  }, [userId, isHydrated, open])
}

export default useNotificationResponses
