import { decodeJWT } from '@baseapp-frontend/utils/functions/token/decodeJWT'
import { getTokens } from '@baseapp-frontend/utils/functions/token/getTokens'
import { isUserTokenValid } from '@baseapp-frontend/utils/functions/token/isUserTokenValid'
import type { JWTContent } from '@baseapp-frontend/utils/types/jwt'

import { SESSION_STATUS } from '../constants'
import type { SessionMaterial, SessionState, StrategySession } from '../types'
import { userFromAccessToken } from './utils'

const inflightRefreshByToken = new Map<string, Promise<SessionState>>()

function toAnonymousState(): SessionState {
  return {
    status: SESSION_STATUS.anonymous,
    user: null,
    session: { accessToken: null, refreshToken: null, sessionToken: null, user: null },
  }
}

// SimpleJWT carries the user in the access token, so the token is the source of identity; the
// stored user only bridges the time the access token is missing.
async function evaluate(session: SessionMaterial): Promise<SessionState> {
  if (!session.accessToken) {
    if (session.refreshToken) {
      return { status: SESSION_STATUS.expired, user: session.user ?? null, session }
    }
    return toAnonymousState()
  }

  const valid = isUserTokenValid(decodeJWT<JWTContent>(session.accessToken))

  return {
    status: valid ? SESSION_STATUS.authenticated : SESSION_STATUS.expired,
    user: userFromAccessToken(session.accessToken) ?? session.user ?? null,
    session,
  }
}

async function doRefresh(session: SessionMaterial): Promise<SessionState> {
  if (!session.refreshToken) return toAnonymousState()

  try {
    const tokens = await getTokens(session.refreshToken)
    const user = userFromAccessToken(tokens.access) ?? session.user ?? null
    // SimpleJWT returns a new refresh token only when rotation is on; otherwise keep the old one.
    const nextSession: SessionMaterial = {
      accessToken: tokens.access,
      refreshToken: tokens.refresh ?? session.refreshToken,
      sessionToken: null,
      user,
    }
    return { status: SESSION_STATUS.authenticated, user, session: nextSession }
  } catch {
    return toAnonymousState()
  }
}

async function refresh(session: SessionMaterial): Promise<SessionState> {
  const { refreshToken } = session
  if (!refreshToken) return toAnonymousState()

  const inflightRefresh = inflightRefreshByToken.get(refreshToken)
  if (inflightRefresh !== undefined) return inflightRefresh

  const nextRefresh = doRefresh(session).finally(() => {
    inflightRefreshByToken.delete(refreshToken)
  })
  inflightRefreshByToken.set(refreshToken, nextRefresh)
  return nextRefresh
}

export function createJwtSession(): StrategySession {
  return { evaluate, refresh }
}
