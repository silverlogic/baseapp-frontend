import { useNotification } from '@baseapp-frontend/utils'

import { useIntl } from 'react-intl'
import { UseMutationConfig, graphql, useMutation } from 'react-relay'

import { ReportCreateMutation } from '../../../../../__generated__/ReportCreateMutation.graphql'

export const ReportCreateMutationQuery = graphql`
  mutation ReportCreateMutation($input: ReportCreateInput!) {
    reportCreate(input: $input) {
      report {
        node {
          id
          created
        }
      }
      errors {
        field
        messages
      }
    }
  }
`

export const useReportCreateMutation = (): [
  (config: UseMutationConfig<ReportCreateMutation>) => void,
  boolean,
] => {
  const [commitMutation, isMutationInFlight] =
    useMutation<ReportCreateMutation>(ReportCreateMutationQuery)

  const { sendMutationErrorToast, sendToast } = useNotification()
  const intl = useIntl()
  const commit = (config: UseMutationConfig<ReportCreateMutation>) => {
    commitMutation({
      ...config,
      onCompleted: (response, errors) => {
        sendMutationErrorToast(response?.reportCreate?.errors, errors)
        config?.onCompleted?.(response, errors)
      },
      onError: (error) => {
        if (error.message.includes('duplicate key value violates unique constraint')) {
          sendToast(
            intl.formatMessage({
              id: 'profiles.report.alreadyReported',
              defaultMessage: 'You have already reported this profile.',
            }),
            { type: 'error' },
          )
        } else {
          sendToast(error.message, { type: 'error' })
        }
        config?.onError?.(error)
      },
    })
  }

  return [commit, isMutationInFlight]
}
