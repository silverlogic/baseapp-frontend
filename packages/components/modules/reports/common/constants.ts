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
  reported: {
    id: 'reports.reported',
    defaultMessage: 'Reported',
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
  textTitle: {
    id: 'reports.text.title',
    defaultMessage: 'How would you describe the problem?',
  },
  textDescription: {
    id: 'reports.text.description',
    defaultMessage: 'Use the text field below to explain what the problem you are reporting is.',
  },
  textPlaceholder: {
    id: 'reports.text.placeholder',
    defaultMessage: 'I find the post to be offensive...',
  },
  submit: {
    id: 'reports.summary.submit',
    defaultMessage: 'Submit Report',
  },
  confirmationTitle: {
    id: 'reports.confirmation.title',
    defaultMessage: 'Thanks for reporting {reportType}',
  },
  loadError: {
    id: 'reports.loadError',
    defaultMessage: 'The report options could not be loaded. Please try again.',
  },
})
