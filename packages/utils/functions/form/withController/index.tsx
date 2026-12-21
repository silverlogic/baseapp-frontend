'use client'

import { ChangeEventHandler, FC, FocusEventHandler, Ref } from 'react'

import { Controller } from 'react-hook-form'

import useDebounce from '../../../hooks/useDebounce'
import type { DebouncedFunction, WithControllerProps } from './types'
import { mergeRefs, toFocusTarget } from './utils'

// With `control`, RHF's ref reaches the wrapped component only as `inputRef`: the component must send
// it to its focusable element (MUI's TextField does). A wrapper that is itself the <input>, or that
// drops `inputRef`, is skipped by RHF's focus-on-error.
function withController<T>(
  Component: FC<T>,
  { shouldDebounce: factoryShouldDebounce = false, debounceTime = 500 } = {},
) {
  return ({
    name,
    control,
    helperText,
    shouldDebounce: runtimeShouldDebounce,
    ...props
  }: WithControllerProps<T>) => {
    if (control) {
      const { onChange, onBlur, inputRef, ...restOfTheProps } = props as typeof props & {
        inputRef?: Ref<unknown>
      }
      const onChangeWithFallback = onChange ?? (() => {})
      const { debouncedFunction: debouncedOnChange } = useDebounce<DebouncedFunction>(
        onChangeWithFallback,
        {
          debounceTime,
        },
      )
      const shouldDebounce = runtimeShouldDebounce ?? factoryShouldDebounce

      return (
        <Controller
          name={name}
          control={control}
          render={({ field: { ref: fieldRef, ...field }, fieldState }) => {
            const handleOnChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (
              event,
            ) => {
              field.onChange(event)
              if (onChange && shouldDebounce) {
                debouncedOnChange(event)
              } else {
                onChange?.(event)
              }
            }
            const handleOnBlur: FocusEventHandler<HTMLInputElement | HTMLTextAreaElement> = (
              event,
            ) => {
              field.onBlur()
              onBlur?.(event)
            }

            // `ref` would reach the root (MUI TextField's <div>), which RHF can't focus on error.
            const registerInput = (instance: unknown) => {
              if (instance) fieldRef(toFocusTarget(instance))
            }

            return (
              <Component
                {...field}
                error={!!fieldState.error}
                name={name}
                onChange={handleOnChange}
                onBlur={handleOnBlur}
                helperText={helperText || (!!fieldState.error && fieldState.error?.message)}
                inputRef={mergeRefs(registerInput, inputRef)}
                {...(restOfTheProps as any)}
              />
            )
          }}
        />
      )
    }

    return <Component name={name} helperText={helperText} {...(props as T)} />
  }
}

export default withController
