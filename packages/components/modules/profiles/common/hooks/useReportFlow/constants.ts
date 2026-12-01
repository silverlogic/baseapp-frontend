import { defineMessages } from 'react-intl'

export const REPORT_STEPS = {
  reasons: 'reasons',
  subTypes: 'subTypes',
  text: 'text',
  summary: 'summary',
  confirmation: 'confirmation',
} as const

/** Sorted last in the reasons list, whatever its label. */
export const OTHER_REPORT_TYPE_KEY = 'other'

export const REPORT_FLOW_MESSAGES = defineMessages({
  title: {
    id: 'profiles.report.title',
    defaultMessage: 'Report',
  },
  anonymousNotice: {
    id: 'profiles.report.anonymousNotice',
    defaultMessage:
      "Your report is anonymous. If someone is in immediate danger, call the local emergency services - don't wait.",
  },
  whyReporting: {
    id: 'profiles.report.whyReporting',
    defaultMessage: 'Why are you reporting this?',
  },
  subTypeQuestion: {
    id: 'profiles.report.summary.subTypeQuestion',
    defaultMessage: 'What type of {reportType}?',
  },
  textTitle: {
    id: 'profiles.report.text.title',
    defaultMessage: 'How would you describe the problem?',
  },
  textDescription: {
    id: 'profiles.report.text.description',
    defaultMessage: 'Use the text field below to explain what the problem you are reporting is.',
  },
  textPlaceholder: {
    id: 'profiles.report.text.placeholder',
    defaultMessage: 'I find the post to be offensive...',
  },
  summaryTitle: {
    id: 'profiles.report.summary.title',
    defaultMessage: "You're about to submit a report",
  },
  aboutProblem: {
    id: 'profiles.report.summary.aboutProblem',
    defaultMessage: 'About the problem',
  },
  submit: {
    id: 'profiles.report.summary.submit',
    defaultMessage: 'Submit Report',
  },
  confirmationTitle: {
    id: 'profiles.report.confirmation.title',
    defaultMessage: 'Thanks for reporting {reportType}',
  },
})
