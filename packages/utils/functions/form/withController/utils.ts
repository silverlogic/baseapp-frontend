import type { Ref, RefCallback } from 'react'

// Sends one instance to several refs. Not memoized: each call returns a new callback, so React
// re-attaches it on every render. Returns a React 19 cleanup for when React calls it directly.
export const mergeRefs =
  <I>(...refs: Array<Ref<I> | undefined>): RefCallback<I> =>
  (instance) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') {
        const cleanup = ref(instance)
        return typeof cleanup === 'function' ? cleanup : () => ref(null)
      }
      if (ref) {
        // eslint-disable-next-line no-param-reassign
        ref.current = instance
        return () => {
          // eslint-disable-next-line no-param-reassign
          ref.current = null
        }
      }
      return undefined
    })
    return () => cleanups.forEach((cleanup) => cleanup?.())
  }

type FocusSource = {
  focus?: () => void
  select?: () => void
  setCustomValidity?: (message: string) => void
  reportValidity?: () => boolean
  isConnected?: boolean
  node?: { isConnected?: boolean } | null
}

// MUI Select's imperative handle exposes its hidden <input> as `node`.
const isDetached = (source: FocusSource) => {
  const node = 'isConnected' in source ? source : source.node
  return node?.isConnected === false
}

// RHF never drops a registered target (it ignores `ref(null)`) and calls these unguarded, so each
// must be safe on a detached <input>, an unmounted MUI Select handle (its focus() throws) or
// MarkdownEditorField's focus-only proxy.
export const toFocusTarget = (instance: unknown) => {
  const source = instance as FocusSource
  return {
    focus: () => {
      if (!isDetached(source)) source.focus?.()
    },
    select: () => source.select?.(),
    setCustomValidity: (message: string) => source.setCustomValidity?.(message),
    reportValidity: () => source.reportValidity?.() ?? true,
  }
}
