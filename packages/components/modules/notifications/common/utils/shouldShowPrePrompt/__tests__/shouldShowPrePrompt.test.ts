import { shouldShowPrePrompt } from '..'

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000
const NOW = 1_700_000_000_000
const fresh = { dismissCount: 0, lastDismissedAt: null }

describe('shouldShowPrePrompt', () => {
  it('shows for fresh state when undetermined', () => {
    expect(shouldShowPrePrompt(fresh, 'undetermined', NOW)).toBe(true)
  })

  it('hides when granted or denied', () => {
    expect(shouldShowPrePrompt(fresh, 'granted', NOW)).toBe(false)
    expect(shouldShowPrePrompt(fresh, 'denied', NOW)).toBe(false)
  })

  it('hides after 3 dismissals', () => {
    const state = { dismissCount: 3, lastDismissedAt: NOW - 30 * DAY }
    expect(shouldShowPrePrompt(state, 'undetermined', NOW)).toBe(false)
  })

  it('hides when dismissed 6 days 23 hours ago', () => {
    const state = { dismissCount: 1, lastDismissedAt: NOW - (7 * DAY - HOUR) }
    expect(shouldShowPrePrompt(state, 'undetermined', NOW)).toBe(false)
  })

  it('shows when dismissed exactly 7 days ago', () => {
    const state = { dismissCount: 1, lastDismissedAt: NOW - 7 * DAY }
    expect(shouldShowPrePrompt(state, 'undetermined', NOW)).toBe(true)
  })

  it('applies a custom cadence', () => {
    const cadence = { maxDismissals: 1, reOfferAfterMs: DAY }
    expect(
      shouldShowPrePrompt({ dismissCount: 0, lastDismissedAt: null }, 'undetermined', NOW, cadence),
    ).toBe(true)
    expect(
      shouldShowPrePrompt(
        { dismissCount: 1, lastDismissedAt: NOW - 30 * DAY },
        'undetermined',
        NOW,
        cadence,
      ),
    ).toBe(false)
  })
})
