import { axios } from '@baseapp-frontend/utils'

import { vi } from 'vitest'

import PushDevicesApi from '../pushDevices'

vi.mock('@baseapp-frontend/utils', () => ({ axios: { post: vi.fn(), delete: vi.fn() } }))

describe('PushDevicesApi', () => {
  beforeEach(() => vi.clearAllMocks())

  it('registers a device with a 5s timeout', async () => {
    const params = { platform: 'ios' as const, registrationId: 'tok:1', name: 'Phone' }
    await PushDevicesApi.registerDevice(params)
    expect(axios.post).toHaveBeenCalledWith('/push-notifications/devices', params, {
      timeout: 5000,
    })
  })

  it('unregisters a device by its url-encoded registration id', async () => {
    await PushDevicesApi.unregisterDevice('tok:1/2')
    expect(axios.delete).toHaveBeenCalledWith('/push-notifications/devices/tok%3A1%2F2', {
      timeout: 5000,
    })
  })
})
