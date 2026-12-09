import AsyncStorage from '@react-native-async-storage/async-storage'

import type { PrePromptState } from '../../../common/types'
import { PRE_PROMPT_STORAGE_KEY } from '../../constants'

const DEFAULT_STATE: PrePromptState = { dismissCount: 0, lastDismissedAt: null }

/** Reads the stored pre-prompt state; a missing or unreadable entry is a fresh state. */
export const loadPrePromptState = async (): Promise<PrePromptState> => {
  try {
    const raw = await AsyncStorage.getItem(PRE_PROMPT_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw)
    return {
      dismissCount: typeof parsed?.dismissCount === 'number' ? parsed.dismissCount : 0,
      lastDismissedAt: typeof parsed?.lastDismissedAt === 'number' ? parsed.lastDismissedAt : null,
    }
  } catch {
    return { ...DEFAULT_STATE }
  }
}

/** Counts a "Not now" at `now`. Never throws. */
export const recordPrePromptDismissed = async (now: number): Promise<void> => {
  try {
    const state = await loadPrePromptState()
    const next: PrePromptState = { dismissCount: state.dismissCount + 1, lastDismissedAt: now }
    await AsyncStorage.setItem(PRE_PROMPT_STORAGE_KEY, JSON.stringify(next))
  } catch (error) {
    console.warn('[push] failed to persist pre-prompt state', error)
  }
}
