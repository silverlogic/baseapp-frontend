import { useNotification } from '@baseapp-frontend/utils'

import { useIntl } from 'react-intl'
import { Disposable, UseMutationConfig, graphql, useMutation } from 'react-relay'

import { ReportCreateMutation } from '../../../../../__generated__/ReportCreateMutation.graphql'

/**
 * Reports any node that implements `ReportsInterface` (profiles, comments, ...).
 * Selecting `reportsCount` / `myReport` on `target` refreshes the reported record in
 * the store, so anything already reading them updates without a refetch.
 */
export const ReportCreateMutationQuery = graphql`
  mutation ReportCreateMutation($input: ReportCreateInput!) {
    reportCreate(input: $input) {
      report {
        node {
          id
          created
        }
      }
      target {
        ... on Node {
          id
        }
        reportsCount
        myReport {
          id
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
  (config: UseMutationConfig<ReportCreateMutation>) => Disposable,
  boolean,
] => {
  const [commitMutation, isMutationInFlight] =
    useMutation<ReportCreateMutation>(ReportCreateMutationQuery)

  const { sendMutationErrorToast, sendToast } = useNotification()
  const intl = useIntl()
  const commit = (config: UseMutationConfig<ReportCreateMutation>) =>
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
              id: 'reports.alreadyReported',
              defaultMessage: 'You have already reported this.',
            }),
            { type: 'error' },
          )
        } else {
          sendToast(error.message, { type: 'error' })
        }
        config?.onError?.(error)
      },
    })

  return [commit, isMutationInFlight]
}
