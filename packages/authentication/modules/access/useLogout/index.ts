import { LOGOUT_EVENT, broadcastEvent } from '@baseapp-frontend/utils'

import { useQueryClient } from '@tanstack/react-query'

import { MFA_API_KEY } from '../../../services/mfa'
import { USER_API_KEY } from '../../../services/user'
import { getSessionService } from '../../../session/client'
import { getActiveAuthModule } from '../../auth-strategy/factory'
import type { AuthSessionClearedEvent } from '../../auth-strategy/types'
import { SESSION_QUERY_KEY } from '../../user/useSession'
import type { UseLogoutOptions } from './types'

const useLogout = ({ onLogout, emitLogoutEvent = true }: UseLogoutOptions = {}) => {
  const queryClient = useQueryClient()
  const { strategy } = getActiveAuthModule()

  /**
   * Drops the stored session and everything cached about its user, without calling the server.
   * For when the server session is already gone, e.g. after a password change.
   */
  const endLocalSession = async (reason?: AuthSessionClearedEvent['reason']) => {
    await getSessionService().clear(reason)
    // `useSession` hears about a cleared session through the session event. A silent logout emits
    // none, so drop its cached state here or a guard reading it would still see a logged-in user.
    queryClient.resetQueries({ queryKey: SESSION_QUERY_KEY })
    queryClient.resetQueries({ queryKey: USER_API_KEY.getUser() })
    queryClient.resetQueries({ queryKey: MFA_API_KEY.default })
  }

  const logout = async () => {
    try {
      // Read the stored tokens before clearing them, so the server session can be ended.
      await strategy.logout(await getSessionService().read())
    } catch {
      // Strategy logout failed; clearing local state anyway
    }

    await endLocalSession(emitLogoutEvent ? 'logout' : undefined)
    onLogout?.()
    if (emitLogoutEvent) {
      // Cross-tab: LOGOUT_EVENT listeners (e.g. the template's redirect to /login) run in every tab.
      broadcastEvent(LOGOUT_EVENT)
    }
  }

  return {
    logout,
    endLocalSession,
  }
}

export default useLogout
