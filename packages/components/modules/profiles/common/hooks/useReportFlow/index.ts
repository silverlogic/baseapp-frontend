import { useMemo, useState } from 'react'

import { useLazyLoadQuery } from 'react-relay'

import { ReportTypeListQuery as ReportTypeListQueryType } from '../../../../../__generated__/ReportTypeListQuery.graphql'
import { useReportCreateMutation } from '../../graphql/mutations/ReportCreate'
import { ReportTypeListQuery } from '../../graphql/queries/ReportTypeList'
import { OTHER_REPORT_TYPE_KEY, REPORT_STEPS } from './constants'
import {
  ReportStep,
  ReportSubTypeNode,
  ReportTypeNode,
  UseReportFlowOptions,
  UseReportFlowReturn,
} from './types'

const sortReportTypes = (a: ReportTypeNode, b: ReportTypeNode) => {
  if (a.key === OTHER_REPORT_TYPE_KEY) return 1
  if (b.key === OTHER_REPORT_TYPE_KEY) return -1
  return a.key > b.key ? 1 : -1
}

/**
 * Step machine of the native report flow:
 * a reason with sub-types goes `reasons → subTypes → summary → confirmation`;
 * a reason without goes `reasons → text → confirmation`.
 * Loads the reasons with `useLazyLoadQuery`, so render it under a Suspense boundary.
 */
const useReportFlow = ({ targetId, onClose }: UseReportFlowOptions): UseReportFlowReturn => {
  const { allReportTypes } = useLazyLoadQuery<ReportTypeListQueryType>(ReportTypeListQuery, {
    topLevelOnly: true,
    targetObjectId: targetId,
  })
  const [commit, isMutationInFlight] = useReportCreateMutation()

  const [step, setStep] = useState<ReportStep>(REPORT_STEPS.reasons)
  const [reportType, setReportType] = useState<ReportTypeNode>()
  const [reportSubType, setReportSubType] = useState<ReportSubTypeNode>()
  const [reportText, setReportText] = useState('')

  const reportTypes = useMemo(
    () =>
      (allReportTypes?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node): node is ReportTypeNode => Boolean(node))
        .sort(sortReportTypes),
    [allReportTypes?.edges],
  )

  const subTypes = useMemo(
    () =>
      (reportType?.subTypes?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node): node is ReportSubTypeNode => Boolean(node)),
    [reportType?.subTypes?.edges],
  )

  const selectReportType = (type: ReportTypeNode) => {
    setReportType(type)
    setReportSubType(undefined)
    setStep(type.subTypes?.edges?.length ? REPORT_STEPS.subTypes : REPORT_STEPS.text)
  }

  const selectReportSubType = (subType: ReportSubTypeNode) => {
    setReportSubType(subType)
    setStep(REPORT_STEPS.summary)
  }

  const goBack = () => {
    // A pending request submitted the current selection; keep it on screen until it settles.
    if (isMutationInFlight) return
    switch (step) {
      case REPORT_STEPS.subTypes:
      case REPORT_STEPS.text:
        setStep(REPORT_STEPS.reasons)
        break
      case REPORT_STEPS.summary:
        setStep(REPORT_STEPS.subTypes)
        break
      default:
        onClose()
    }
  }

  const canSubmit =
    !isMutationInFlight &&
    Boolean(reportType) &&
    (step === REPORT_STEPS.summary || (step === REPORT_STEPS.text && reportText.trim().length > 0))

  const submit = () => {
    if (!canSubmit || !reportType) return

    commit({
      variables: {
        input: {
          reportSubject: step === REPORT_STEPS.text ? reportText.trim() : '',
          reportTypeId: reportSubType?.id ?? reportType.id,
          targetObjectId: targetId,
        },
      },
      onCompleted: (response, errors) => {
        // Payload errors are toasted by the mutation hook; a rejected report is not a confirmation.
        if (errors || response?.reportCreate?.errors?.length) {
          onClose()
          return
        }
        setStep(REPORT_STEPS.confirmation)
      },
      onError: () => {
        onClose()
      },
    })
  }

  return {
    step,
    reportTypes,
    reportType,
    subTypes,
    reportSubType,
    reportText,
    setReportText,
    canSubmit,
    isMutationInFlight,
    selectReportType,
    selectReportSubType,
    goBack,
    submit,
  }
}

export default useReportFlow
