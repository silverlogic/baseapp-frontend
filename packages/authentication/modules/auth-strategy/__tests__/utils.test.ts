import { getExpoConstant } from '@baseapp-frontend/utils/functions/expo'

import { getActiveStrategyId } from '../utils'

vi.mock('@baseapp-frontend/utils/functions/expo', () => ({ getExpoConstant: vi.fn() }))

const getExpoConstantMock = vi.mocked(getExpoConstant)

describe('getActiveStrategyId', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
    delete process.env.NEXT_PUBLIC_AUTH_STRATEGY
    getExpoConstantMock.mockReset()
  })

  afterAll(() => {
    process.env = originalEnv
  })

  it('reads the web variable', () => {
    process.env.NEXT_PUBLIC_AUTH_STRATEGY = 'web-strategy'
    getExpoConstantMock.mockReturnValue('expo-strategy')

    expect(getActiveStrategyId()).toBe('web-strategy')
  })

  it('reads the Expo variable when the web one is not set', () => {
    getExpoConstantMock.mockReturnValue('expo-strategy')

    expect(getActiveStrategyId()).toBe('expo-strategy')
    expect(getExpoConstantMock).toHaveBeenCalledWith('EXPO_PUBLIC_AUTH_STRATEGY')
  })

  it('falls back to the default strategy when neither is set', () => {
    getExpoConstantMock.mockReturnValue(undefined)

    expect(getActiveStrategyId()).toBe('allauth')
  })

  it('falls back to the default strategy when both are empty', () => {
    process.env.NEXT_PUBLIC_AUTH_STRATEGY = ''
    getExpoConstantMock.mockReturnValue('')

    expect(getActiveStrategyId()).toBe('allauth')
  })
})
