import { defineMessages } from 'react-intl'

export const REPORT_STEPS = {
  report: 'report',
  subTypes: 'subTypes',
  text: 'text',
  summary: 'summary',
  confirmation: 'confirmation',
} as const

/** The catch-all report type; listed last. */
export const OTHER_REPORT_TYPE_KEY = 'other'

export const REPORT_MESSAGES = defineMessages({
  title: {
    id: 'reports.title',
    defaultMessage: 'Report',
  },
  anonymousNotice: {
    id: 'reports.anonymousNotice',
    defaultMessage:
      "Your report is anonymous. If someone is in immediate danger, call the local emergency services - don't wait.",
  },
  whyReporting: {
    id: 'reports.whyReporting',
    defaultMessage: 'Why are you reporting this?',
  },
})
