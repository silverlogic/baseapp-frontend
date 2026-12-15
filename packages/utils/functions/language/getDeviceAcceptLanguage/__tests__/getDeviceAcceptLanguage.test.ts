import { getLocales } from 'expo-localization'
import type { Mock } from 'vitest'

import { getDeviceAcceptLanguage as getWebAcceptLanguage } from '..'
import { getDeviceAcceptLanguage } from '../index.native'

vi.mock('expo-localization', async () => ({
  getLocales: vi.fn(),
}))

const locales = (...languageTags: string[]) =>
  languageTags.map((languageTag) => ({ languageTag, languageCode: languageTag.split('-')[0] }))

describe('getDeviceAcceptLanguage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lists the device languages in order, with decreasing quality', () => {
    ;(getLocales as Mock).mockReturnValue(locales('pt-BR', 'en-US', 'es-ES'))

    expect(getDeviceAcceptLanguage()).toBe('pt-BR, en-US;q=0.9, es-ES;q=0.8')
  })

  it('sends a single language without a quality', () => {
    ;(getLocales as Mock).mockReturnValue(locales('es-MX'))

    expect(getDeviceAcceptLanguage()).toBe('es-MX')
  })

  it('drops repeated languages', () => {
    ;(getLocales as Mock).mockReturnValue(locales('pt-BR', 'pt-BR', 'en-US'))

    expect(getDeviceAcceptLanguage()).toBe('pt-BR, en-US;q=0.9')
  })

  it('never lowers the quality below 0.1', () => {
    const tags = Array.from({ length: 12 }, (_, index) => `x${index}`)
    ;(getLocales as Mock).mockReturnValue(locales(...tags))

    expect(getDeviceAcceptLanguage()?.split(', ').slice(-3)).toEqual([
      'x9;q=0.1',
      'x10;q=0.1',
      'x11;q=0.1',
    ])
  })

  it('returns undefined when the device reports no language', () => {
    ;(getLocales as Mock).mockReturnValue([])

    expect(getDeviceAcceptLanguage()).toBeUndefined()
  })

  it('returns undefined on the web, where the browser sends its own languages', () => {
    ;(getLocales as Mock).mockReturnValue(locales('pt-BR'))

    expect(getWebAcceptLanguage()).toBeUndefined()
    expect(getLocales).not.toHaveBeenCalled()
  })
})
