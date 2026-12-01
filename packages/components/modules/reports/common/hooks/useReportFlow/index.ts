import { useMemo, useState } from 'react'

import { useLazyLoadQuery } from 'react-relay'

import type { ReportTypeListQuery as ReportTypeListQueryType } from '../../../../../__generated__/ReportTypeListQuery.graphql'
import { OTHER_REPORT_TYPE_KEY, REPORT_STEPS } from '../../constants'
import { useReportCreateMutation } from '../../graphql/mutations/ReportCreate'
import { ReportTypeListQuery } from '../../graphql/queries/ReportTypeList'
import type { ReportStep, ReportTypeNode, ReportTypeSubTypeNode } from '../../types'
import type { UseReportFlowOptions, UseReportFlowResult } from './types'

/**
 * The headless report flow for any node implementing `ReportsInterface`: the report types
 * available for the target, the step and the selections, and the submission. Platforms render
 * the steps (web `ReportDialog`, native `ReportDrawer`) and choose which ones they show.
 *
 * It suspends while the report types load, so render the consumer inside a `Suspense`
 * boundary, and mount it only while the flow is open so every opening starts over.
 */
const useReportFlow = ({ targetId, onClose }: UseReportFlowOptions): UseReportFlowResult => {
  const { allReportTypes } = useLazyLoadQuery<ReportTypeListQueryType>(ReportTypeListQuery, {
    topLevelOnly: true,
    targetObjectId: targetId,
  })
  const [currentStep, setCurrentStep] = useState<ReportStep>(REPORT_STEPS.report)
  const [reportType, setReportType] = useState<ReportTypeNode>()
  const [reportSubType, setReportSubType] = useState<ReportTypeSubTypeNode>()
  const [reportText, setReportText] = useState('')
  const [commitMutation, isMutationInFlight] = useReportCreateMutation()

  const reportTypes = useMemo(
    () =>
      (allReportTypes?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node): node is ReportTypeNode => !!node)
        .sort((a, b) => {
          if (a.key === OTHER_REPORT_TYPE_KEY) return 1
          if (b.key === OTHER_REPORT_TYPE_KEY) return -1
          return a.key > b.key ? 1 : -1
        }),
    [allReportTypes?.edges],
  )
  const subTypes = useMemo(
    () =>
      (reportType?.subTypes?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node): node is NonNullable<ReportTypeSubTypeNode> => !!node),
    [reportType?.subTypes?.edges],
  )

  // No reset here: the step stays in place while the dialog or drawer animates out, and the
  // flow starts over because the consumer unmounts it once closed.
  const close = () => onClose()

  const selectReportType = (selectedReportType: ReportTypeNode) => {
    setReportType(selectedReportType)
    setReportSubType(undefined)
    // The same filter as `subTypes`, so a type whose edges have no nodes skips the step.
    const hasSubTypes = (selectedReportType.subTypes?.edges ?? []).some((edge) => !!edge?.node)
    setCurrentStep(hasSubTypes ? REPORT_STEPS.subTypes : REPORT_STEPS.text)
  }

  const selectReportSubType = (selectedReportSubType: ReportTypeSubTypeNode) => {
    setReportSubType(selectedReportSubType)
    setCurrentStep(REPORT_STEPS.text)
  }

  const submitReport = () => {
    if (isMutationInFlight || !targetId || !reportType) {
      return
    }
    commitMutation({
      variables: {
        input: {
          reportSubject: reportText,
          // The most specific type the user picked: the sub-type when there is one.
          reportTypeId: reportSubType?.id ?? reportType.id,
          targetObjectId: targetId,
        },
      },
      // Failures are toasted by the mutation hook.
      onCompleted: (response, errors) => {
        if (!errors?.length && !response?.reportCreate?.errors?.length) {
          setCurrentStep(REPORT_STEPS.confirmation)
          return
        }
        close()
      },
      onError: close,
    })
  }

  return {
    currentStep,
    setCurrentStep,
    reportTypes,
    subTypes,
    reportType,
    reportSubType,
    reportText,
    setReportText,
    selectReportType,
    selectReportSubType,
    submitReport,
    isMutationInFlight,
    close,
  }
}

export default useReportFlow
