import * as authentication from '../../../index'

// Apps built before AllAuth import these from the package root. They stay exported, on top of
// the session API, so those apps keep compiling and working under either auth strategy.
describe('legacy user exports', () => {
  it.each(['getUser', 'getUserSSR', 'useJWTUser'] as const)('exports %s', (name) => {
    expect(typeof authentication[name]).toBe('function')
  })
})
