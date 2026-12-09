import type { MinimalProfile } from '@baseapp-frontend/authentication'

import { NOTIFICATIONS_FALLBACK_HREF, planNotificationOpen } from '../pushPayload'
import type { PushExtra } from '../pushPayload/types'
import type { OpenNotificationDeps } from './types'

const swallow = (error: unknown) => console.warn('[push] failed to mark notification read', error)

/**
 * Opens a tapped push: switches to the target profile if needed, marks it read
 * (fire-and-forget) and navigates. A profile that can't be loaded falls back to
 * `/notifications` without changing the current profile.
 */
export const openNotification = async (
  extra: PushExtra,
  deps: OpenNotificationDeps,
): Promise<void> => {
  const plan = planNotificationOpen(extra, deps.currentProfileId)

  if (plan.switchProfileTo) {
    let profile: MinimalProfile | null
    try {
      profile = await deps.fetchProfile(plan.switchProfileTo)
      if (!profile) {
        deps.navigate(NOTIFICATIONS_FALLBACK_HREF)
        return
      }
      await deps.switchProfile(profile)
    } catch (error) {
      console.warn('[push] failed to switch profile', error)
      deps.navigate(NOTIFICATIONS_FALLBACK_HREF)
      return
    }
    try {
      deps.notifyProfileSwitched(profile)
    } catch (error) {
      console.warn('[push] failed to announce the profile switch', error)
    }
  }

  if (plan.markReadId) {
    const { markReadId } = plan
    // markRead may throw synchronously or reject; neither may block navigation.
    // The executor runs synchronously, so a sync throw becomes a rejection here.
    new Promise<void>((resolve) => {
      resolve(deps.markRead(markReadId))
    }).catch(swallow)
  }

  deps.navigate(plan.href)
}
