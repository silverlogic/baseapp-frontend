'use client'

import { useEffect } from 'react'

import { AUTH_UNAUTHORIZED_EVENT } from '@baseapp-frontend/utils/constants/events'
import { eventEmitter } from '@baseapp-frontend/utils/functions/events'

import { handleClientUnauthorized } from '../../../session/client'

/**
 * Connects the HTTP layer to the session service: a request that comes back unauthorized emits
 * `AUTH_UNAUTHORIZED`, and this hook answers it by asking the session service to refresh. The
 * request then retries on `AUTH_SESSION_REFRESHED` or gives up on `AUTH_SESSION_CLEARED`.
 *
 * Mount it once, near the root of the app. It has no platform dependency, so web and React Native
 * share it.
 */
export const useSessionRuntime = () => {
  useEffect(() => {
    const handleUnauthorized = () => {
      // The outcome reaches the waiting request through the session events, so a rejection here
      // has nothing left to report.
      handleClientUnauthorized().catch(() => undefined)
    }

    eventEmitter.on(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)

    return () => {
      eventEmitter.removeListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])
}
