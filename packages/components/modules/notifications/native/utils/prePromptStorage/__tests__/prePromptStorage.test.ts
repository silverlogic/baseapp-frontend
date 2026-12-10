import AsyncStorage from '@react-native-async-storage/async-storage'
import { type Mock, vi } from 'vitest'

import { loadPrePromptState, recordPrePromptDismissed } from '..'
import { PRE_PROMPT_STORAGE_KEY } from '../../../constants'

vi.mock('expo-notifications', () => ({ AndroidImportance: { DEFAULT: 3, HIGH: 4 } }))

vi.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: vi.fn(), setItem: vi.fn() },
}))

const NOW = 1_700_000_000_000
const fresh = { dismissCount: 0, lastDismissedAt: null }

describe('prePrompt persistence', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns the default state when AsyncStorage throws', async () => {
    ;(AsyncStorage.getItem as Mock).mockRejectedValue(new Error('boom'))
    await expect(loadPrePromptState()).resolves.toEqual(fresh)
  })

  it('returns the default state when nothing or garbage is stored', async () => {
    ;(AsyncStorage.getItem as Mock).mockResolvedValueOnce(null)
    await expect(loadPrePromptState()).resolves.toEqual(fresh)
    ;(AsyncStorage.getItem as Mock).mockResolvedValueOnce('not json')
    await expect(loadPrePromptState()).resolves.toEqual(fresh)
  })

  it('records a dismissal incrementing the count', async () => {
    ;(AsyncStorage.getItem as Mock).mockResolvedValue(
      JSON.stringify({ dismissCount: 1, lastDismissedAt: 5 }),
    )
    await recordPrePromptDismissed(NOW)
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      PRE_PROMPT_STORAGE_KEY,
      JSON.stringify({ dismissCount: 2, lastDismissedAt: NOW }),
    )
  })

  it('does not throw when writing fails', async () => {
    ;(AsyncStorage.getItem as Mock).mockResolvedValue(null)
    ;(AsyncStorage.setItem as Mock).mockRejectedValue(new Error('boom'))
    await expect(recordPrePromptDismissed(NOW)).resolves.toBeUndefined()
  })
})
