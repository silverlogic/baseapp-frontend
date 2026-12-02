import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import type { AllAuthLoginResponse } from '../types/allauth'
import type { AllAuthErrorBody, RecoveryCodesState, TotpSetup } from '../types/allauthMfa'

const BASE = '/_allauth/app/v1'

export class ReauthRequiredError extends Error {
  constructor(message = 'Reauthentication required') {
    super(message)
    this.name = 'ReauthRequiredError'
  }
}

/**
 * baseAppFetch throws `new Error(JSON.stringify(body))` for non-2xx responses: the HTTP status is
 * lost and the body is NOT camelized, but allauth bodies carry `status` themselves.
 */
const parseErrorBody = (error: unknown): AllAuthErrorBody | null => {
  if (!(error instanceof Error)) return null
  try {
    const parsed = JSON.parse(error.message)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const isReauthRequired = (body: AllAuthErrorBody | null) =>
  body?.status === 401 && !!body.data?.flows?.some((flow) => flow.id === 'reauthenticate')

const withReauth = async <T>(request: () => Promise<T>): Promise<T> => {
  try {
    return await request()
  } catch (error) {
    if (isReauthRequired(parseErrorBody(error))) throw new ReauthRequiredError()
    throw error
  }
}

/**
 * allauth MFA headless endpoints (app client, Bearer token attached by baseAppFetch).
 */
export default class AllAuthMfaApi {
  static async getTotpSetup(): Promise<TotpSetup> {
    try {
      await baseAppFetch(`${BASE}/account/authenticators/totp`, { method: 'GET' })
      return { active: true }
    } catch (error) {
      const body = parseErrorBody(error)
      if (body?.status === 404 && body.meta?.secret) {
        return { active: false, secret: body.meta.secret, totpUrl: body.meta.totp_url ?? '' }
      }
      throw error
    }
  }

  static activateTotp(code: string): Promise<void> {
    return withReauth(() =>
      baseAppFetch(`${BASE}/account/authenticators/totp`, { method: 'POST', body: { code } }),
    )
  }

  static deactivateTotp(): Promise<void> {
    return withReauth(() =>
      baseAppFetch(`${BASE}/account/authenticators/totp`, { method: 'DELETE' }),
    )
  }

  static async getRecoveryCodes(): Promise<RecoveryCodesState> {
    const response = await withReauth(() =>
      baseAppFetch(`${BASE}/account/authenticators/recovery-codes`, { method: 'GET' }),
    )
    return {
      unusedCodes: response.data.unusedCodes,
      totalCodeCount: response.data.totalCodeCount,
    }
  }

  static async regenerateRecoveryCodes(): Promise<{ unusedCodes: string[] }> {
    const response = await withReauth(() =>
      baseAppFetch(`${BASE}/account/authenticators/recovery-codes`, { method: 'POST' }),
    )
    return { unusedCodes: response.data.unusedCodes }
  }

  static reauthenticate(password: string): Promise<void> {
    return baseAppFetch(`${BASE}/auth/reauthenticate`, { method: 'POST', body: { password } })
  }

  static authenticate2fa({
    code,
    sessionToken,
  }: {
    code: string
    sessionToken: string
  }): Promise<AllAuthLoginResponse> {
    return baseAppFetch(`${BASE}/auth/2fa/authenticate`, {
      method: 'POST',
      body: { code },
      headers: { 'X-Session-Token': sessionToken },
      // A pending login has no access token. Without this, an expired pending flow (401) would
      // make baseAppFetch run awaitSessionRecovery and trigger a refresh / session clear.
      servicesWithoutToken: [/.*/],
    })
  }
}
