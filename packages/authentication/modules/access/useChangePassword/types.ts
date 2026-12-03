import type { UseMutationOptions } from '@tanstack/react-query'
import type { UseFormProps } from 'react-hook-form'
import { z } from 'zod'

import type { ChangePasswordResult } from '../../auth-strategy/types'

export type ChangePasswordForm = {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}

export interface UseChangePassword {
  token?: string
  validationSchema?: z.ZodType<ChangePasswordForm, ChangePasswordForm>
  defaultValues?: ChangePasswordForm
  /** When the form validates. Defaults to `onChange`. */
  mode?: UseFormProps<ChangePasswordForm>['mode']
  options?: UseMutationOptions<ChangePasswordResult, unknown, ChangePasswordForm, any>
  enableFormApiErrors?: boolean
}
