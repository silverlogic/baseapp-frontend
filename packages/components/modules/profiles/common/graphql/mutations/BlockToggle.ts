import { useNotification } from '@baseapp-frontend/utils'

import { useIntl } from 'react-intl'
import { Disposable, UseMutationConfig, graphql, useMutation } from 'react-relay'

import { BlockToggleMutation } from '../../../../../__generated__/BlockToggleMutation.graphql'

export const BlockToggleMutationQuery = graphql`
  mutation BlockToggleMutation($input: BlockToggleInput!) {
    blockToggle(input: $input) {
      block {
        node {
          id
        }
      }
      blockDeletedId @deleteRecord
      target {
        id
        isBlockedByMe
        ...BlockToggleFragment
      }
      errors {
        field
        messages
      }
    }
  }
`

export interface UseBlockToggleMutationOptions {
  /** Display name of the target, interpolated into the "{name} is blocked" toasts. */
  targetName?: string | null
}

/**
 * Block / unblock toggle with the shared toast behaviour: payload errors toast through
 * `sendMutationErrorToast`, transport errors through `sendToast`, and a success shows the same
 * info toast web uses (`profiles.blockDialog.blockedToast` / `unblockedToast`).
 */
export const useBlockToggleMutation = ({
  targetName,
}: UseBlockToggleMutationOptions = {}): [
  (config: UseMutationConfig<BlockToggleMutation>) => Disposable,
  boolean,
] => {
  const intl = useIntl()
  const { sendMutationErrorToast, sendToast } = useNotification()
  const [commitMutation, isMutationInFlight] =
    useMutation<BlockToggleMutation>(BlockToggleMutationQuery)

  const commit = (config: UseMutationConfig<BlockToggleMutation>) =>
    commitMutation({
      ...config,
      onCompleted: (response, errors) => {
        const errorMessage = sendMutationErrorToast(response?.blockToggle?.errors, errors)
        // `target` and `isBlockedByMe` are nullable in the schema: toast only an explicit state.
        const isBlockedByMe = response?.blockToggle?.target?.isBlockedByMe
        if (!errorMessage && typeof isBlockedByMe === 'boolean') {
          sendToast(
            isBlockedByMe
              ? intl.formatMessage(
                  { id: 'profiles.blockDialog.blockedToast', defaultMessage: '{name} is blocked' },
                  { name: targetName ?? '' },
                )
              : intl.formatMessage(
                  {
                    id: 'profiles.blockDialog.unblockedToast',
                    defaultMessage: '{name} is unblocked',
                  },
                  { name: targetName ?? '' },
                ),
            { type: 'info' },
          )
        }
        config?.onCompleted?.(response, errors)
      },
      onError: (error) => {
        sendToast(error.message, { type: 'error' })
        config?.onError?.(error)
      },
    })

  return [commit, isMutationInFlight]
}
