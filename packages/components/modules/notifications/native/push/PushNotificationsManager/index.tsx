import { Suspense, useEffect, useRef, useState } from 'react'

import { type User, useJWTUser } from '@baseapp-frontend/authentication'
import { LOGOUT_EVENT, useEventSubscription } from '@baseapp-frontend/utils'
import type { JWTContent } from '@baseapp-frontend/utils/types/jwt'

import { getPermissionsAsync } from 'expo-notifications'
import { useRootNavigationState } from 'expo-router'
import { useIntl } from 'react-intl'
import { AppState } from 'react-native'

import type { OsPermissionStatus } from '../../../common/types'
import { shouldShowPrePrompt } from '../../../common/utils/shouldShowPrePrompt'
import { loadPrePromptState } from '../../utils/prePromptStorage'
import { unregisterCurrentDevice } from '../../utils/registration'
import { setupAndroidChannels } from '../../utils/setupAndroidChannels'
import PushPermissionPrePrompt from '../PushPermissionPrePrompt'
import useNotificationResponses from '../useNotificationResponses'
import usePushTokenRegistration from '../usePushTokenRegistration'
import SilentErrorBoundary from './SilentErrorBoundary'
import UnreadNotificationsSync from './UnreadNotificationsSync'
import type { PushNotificationsManagerProps } from './types'

/**
 * Wires push notifications for the whole app. Renders nothing but the permission
 * pre-prompt. Mount inside RelayProvider, CurrentProfileProvider, NotificationProvider and
 * ReactQueryProvider, before the root Stack, so it is also mounted on the auth screens
 * (cold-start taps).
 */
const PushNotificationsManager = <TUser extends Partial<User> & JWTContent = User & JWTContent>({
  canOfferPrePrompt: canOfferPrePromptToUser,
  prePromptCadence,
  androidChannels,
  formatProfileSwitchedMessage,
}: PushNotificationsManagerProps<TUser>) => {
  const intl = useIntl()
  const { user, isLoading } = useJWTUser<TUser>()
  const isNavigationReady = !!useRootNavigationState()?.key

  // While auth is loading, keep the last resolved user so a tap isn't treated as logged out.
  const resolvedUserId = user?.id != null ? String(user.id) : null
  const lastUserId = useRef<string | null>(resolvedUserId)
  if (!isLoading || resolvedUserId) lastUserId.current = resolvedUserId
  const userId = lastUserId.current
  const isHydrated = !isLoading && isNavigationReady

  usePushTokenRegistration({ userId })
  useNotificationResponses({ userId, isHydrated, formatProfileSwitchedMessage })
  useEventSubscription(LOGOUT_EVENT, unregisterCurrentDevice)

  const channelsReady = useRef(false)
  useEffect(() => {
    if (!userId || channelsReady.current) return
    channelsReady.current = true
    setupAndroidChannels(intl, androidChannels).catch((error) =>
      console.warn('[push] failed to set up android channels', error),
    )
  }, [userId, intl, androidChannels])

  // Lets the unread-count boundary retry after a failure (e.g. offline cold start).
  const [foregroundCount, setForegroundCount] = useState(0)
  useEffect(() => {
    if (!userId) return undefined
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegroundCount((count) => count + 1)
    })
    return () => subscription.remove()
  }, [userId])

  // Read inside the evaluation without restarting it when the caller passes a new object.
  const cadence = useRef(prePromptCadence)
  cadence.current = prePromptCadence

  // Evaluated at most once per user per session: once closed it stays hidden for that user
  // until the next launch, but a different user gets their own evaluation.
  const canOfferPrePrompt = !!user && (canOfferPrePromptToUser?.(user) ?? true)
  const [prePrompt, setPrePrompt] = useState<{
    userId: string | null
    status: 'visible' | 'done'
  }>({ userId: null, status: 'done' })
  const evaluatedUserId = prePrompt.userId
  useEffect(() => {
    if (!userId || !isHydrated || !canOfferPrePrompt || evaluatedUserId === userId) {
      return undefined
    }
    let cancelled = false
    Promise.all([loadPrePromptState(), getPermissionsAsync()])
      .then(([state, { status }]) => {
        if (cancelled) return
        const show = shouldShowPrePrompt(
          state,
          status as OsPermissionStatus,
          Date.now(),
          cadence.current,
        )
        setPrePrompt({ userId, status: show ? 'visible' : 'done' })
      })
      .catch((error) => console.warn('[push] failed to evaluate pre-prompt', error))
    return () => {
      cancelled = true
    }
  }, [userId, isHydrated, canOfferPrePrompt, evaluatedUserId])

  const showPrePrompt =
    !!userId &&
    isHydrated &&
    canOfferPrePrompt &&
    prePrompt.userId === userId &&
    prePrompt.status === 'visible'

  if (!userId) return null

  return (
    <>
      <SilentErrorBoundary key={userId} resetKey={foregroundCount}>
        <Suspense fallback={null}>
          <UnreadNotificationsSync fetchKey={foregroundCount} />
        </Suspense>
      </SilentErrorBoundary>
      <PushPermissionPrePrompt
        visible={showPrePrompt}
        userId={userId}
        onClose={() => setPrePrompt({ userId, status: 'done' })}
      />
    </>
  )
}

export default PushNotificationsManager
