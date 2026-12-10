import { axios } from '@baseapp-frontend/utils'

import { PUSH_DEVICES_REQUEST_TIMEOUT_MS } from '../constants'
import type { RegisterDeviceParams } from '../types'

const baseUrl = '/push-notifications/devices'

/** The backend's native push-token endpoints (APNs/FCM device registrations). */
export default class PushDevicesApi {
  static async registerDevice(params: RegisterDeviceParams): Promise<void> {
    await axios.post(baseUrl, params, { timeout: PUSH_DEVICES_REQUEST_TIMEOUT_MS })
  }

  static async unregisterDevice(registrationId: string): Promise<void> {
    await axios.delete(`${baseUrl}/${encodeURIComponent(registrationId)}`, {
      timeout: PUSH_DEVICES_REQUEST_TIMEOUT_MS,
    })
  }
}
