import { useNotification } from '@baseapp-frontend/utils'

import { Disposable, UseMutationConfig, graphql, useMutation } from 'react-relay'

import { NotificationSettingToggleMutation as NotificationSettingToggleMutationType } from '../../../../../__generated__/NotificationSettingToggleMutation.graphql'

export const NotificationSettingToggleMutation = graphql`
  mutation NotificationSettingToggleMutation($input: NotificationSettingToggleInput!) {
    notificationSettingToggle(input: $input) {
      notificationSetting {
        user {
          ...NotificationsSettingsFragment
        }
      }
    }
  }
`

export const useNotificationSettingToggleMutation = (): [
  (config: UseMutationConfig<NotificationSettingToggleMutationType>) => Disposable,
  boolean,
] => {
  const { sendMutationErrorToast, sendToast } = useNotification()
  const [commitMutation, isMutationInFlight] = useMutation<NotificationSettingToggleMutationType>(
    NotificationSettingToggleMutation,
  )

  const commit = (config: UseMutationConfig<NotificationSettingToggleMutationType>) =>
    commitMutation({
      ...config,
      onCompleted: (response, errors) => {
        sendMutationErrorToast(undefined, errors)

        config?.onCompleted?.(response, errors)
      },
      onError: (error) => {
        // A caller with its own error handling shows its own message; one toast, not two.
        if (config?.onError) {
          config.onError(error)
          return
        }
        sendToast(error.message, { type: 'error' })
      },
    })

  return [commit, isMutationInFlight]
}
