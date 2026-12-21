import { createRef } from 'react'

import { mergeRefs, toFocusTarget } from '../utils'

describe('withController utils', () => {
  describe('toFocusTarget', () => {
    it('focuses a connected element', () => {
      const input = document.createElement('input')
      document.body.appendChild(input)

      toFocusTarget(input).focus()

      expect(document.activeElement).toBe(input)
      input.remove()
    })

    it('skips a detached element', () => {
      const input = document.createElement('input')
      const focus = jest.spyOn(input, 'focus')

      toFocusTarget(input).focus()

      expect(focus).not.toHaveBeenCalled()
    })

    it("does not call an unmounted MUI Select handle's focus (it would throw)", () => {
      const handle = {
        focus: jest.fn(() => {
          throw new TypeError("Cannot read properties of null (reading 'focus')")
        }),
        node: document.createElement('input'), // detached hidden input
        value: '',
      }

      expect(() => toFocusTarget(handle).focus()).not.toThrow()
      expect(handle.focus).not.toHaveBeenCalled()
    })

    it('forwards focus to a proxy without DOM methods and no-ops the rest', () => {
      const proxy = { value: '', focus: jest.fn(), setSelectionRange: () => {} }
      const target = toFocusTarget(proxy)

      target.focus()

      expect(proxy.focus).toHaveBeenCalledTimes(1)
      expect(() => target.select()).not.toThrow()
      expect(() => target.setCustomValidity('Required')).not.toThrow()
      expect(target.reportValidity()).toBe(true)
    })
  })

  describe('mergeRefs', () => {
    it('sets object and callback refs, and clears them with null', () => {
      const objectRef = createRef<HTMLInputElement>()
      const callbackRef = jest.fn()
      const input = document.createElement('input')
      const merged = mergeRefs<HTMLInputElement>(objectRef, callbackRef, undefined)

      merged(input)
      expect(objectRef.current).toBe(input)
      expect(callbackRef).toHaveBeenLastCalledWith(input)

      merged(null)
      expect(objectRef.current).toBeNull()
      expect(callbackRef).toHaveBeenLastCalledWith(null)
    })

    it("runs a React 19 callback ref's cleanup instead of calling it with null", () => {
      const cleanup = jest.fn()
      const callbackRef = jest.fn(() => cleanup)
      const input = document.createElement('input')

      const dispose = mergeRefs<HTMLInputElement>(callbackRef)(input)
      expect(typeof dispose).toBe('function')
      if (typeof dispose === 'function') dispose()

      expect(cleanup).toHaveBeenCalledTimes(1)
      expect(callbackRef).toHaveBeenCalledTimes(1)
      expect(callbackRef).not.toHaveBeenCalledWith(null)
    })
  })
})
