'use client'

import { useMemo } from 'react'

import { setFormApiErrors } from '@baseapp-frontend/utils'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { type SubmitHandler, useForm } from 'react-hook-form'

import { getActiveAuthModule } from '../../auth-strategy/factory'
import type { AuthError } from '../../auth-strategy/types'
import useLogout from '../useLogout'
import { DEFAULT_INITIAL_VALUES, DEFAULT_VALIDATION_SCHEMA } from './constants'
import type { ChangePasswordForm, UseChangePassword } from './types'

const useChangePassword = ({
  token,
  validationSchema = DEFAULT_VALIDATION_SCHEMA,
  defaultValues = DEFAULT_INITIAL_VALUES,
  mode = 'onChange',
  enableFormApiErrors = true,
  options = {},
}: UseChangePassword) => {
  const strategy = useMemo(() => getActiveAuthModule().strategy, [])
  const { endLocalSession } = useLogout()

  const form = useForm<ChangePasswordForm>({
    defaultValues,
    resolver: zodResolver(validationSchema),
    mode,
  })

  const mutation = useMutation({
    mutationFn: async ({ currentPassword, newPassword }: ChangePasswordForm) => {
      const result = await strategy.changePassword({ currentPassword, newPassword, token })
      if (result.sessionEnded) {
        // The stored tokens no longer work. Drop them here, so no screen has to: clearing the
        // session is what sends the user to log in again with the new password.
        await endLocalSession('password_changed')
      }
      return result
    },
    ...options,
    onError: (err: AuthError | Error, variables, context) => {
      options?.onError?.(err, variables, context)
      if (enableFormApiErrors) {
        const errorWithFieldErrors =
          err && typeof err === 'object' && 'fieldErrors' in err
            ? { response: { data: err.fieldErrors } }
            : err
        setFormApiErrors(form, errorWithFieldErrors)
      }
    },
    onSuccess: (response, variables, context) => {
      form.reset()
      options?.onSuccess?.(response, variables, context)
    },
  })

  const handleSubmit: SubmitHandler<ChangePasswordForm> = async (values) => {
    try {
      await mutation.mutateAsync(values)
    } catch (error) {
      // mutateAsync will raise an error if there's an API error
    }
  }

  return {
    form: {
      ...form,
      handleSubmit: form.handleSubmit(handleSubmit),
    },
    mutation,
  }
}

export default useChangePassword
