---
'@baseapp-frontend/components': minor
'@baseapp-frontend/design-system': minor
---

Comments can be reported on native: long-pressing another user's comment shows a **Report Comment**
action in the action sheet, which opens the report flow for that comment (type → sub-type →
optional description → confirmation). It follows the web rule: shown only when the backend grants
`hasPerm(perm: "report")` and never on a comment posted as the current profile.

**`@baseapp-frontend/components`**

- **`@baseapp-frontend/components/reports/native`** (new): `ReportDrawer`, a controlled bottom
  drawer (`targetId`, `visible`, `onClose`) for any node implementing `ReportsInterface`, so other
  native modules can reuse it. The description is optional and there is no summary step. A failed
  load of the report types shows an error in the drawer instead of crashing the screen.
- **`@baseapp-frontend/components/reports/common`**: new headless `useReportFlow` hook (report
  types sorted with "Other" last, step and selections, submission) used by both the web
  `ReportDialog` and the native `ReportDrawer`; `ReportStep` type; `REPORT_MESSAGES` gains the text
  step, submit, confirmation and `loadError` messages. The web dialog's behavior is unchanged; its
  `SelectReportTypeStep` now takes `onSelectReportType` / `onSelectReportSubType`.
- Native `CommentActionsProvider` passes `onReport` and hosts the `ReportDrawer`;
  `CommentActionSheet` renders the report action with a flag icon and is now as tall as its
  actions (it was fixed at 30% of the screen, which cut the fifth action off).
- New string `reports.loadError` (en, es, pt).

**`@baseapp-frontend/design-system`**

- Native `FlagIcon`.
- Native `BottomDrawer` accepts `stackBehavior` (what presenting it does to a drawer that is
  already open) and `onDismiss` (fires once the drawer has closed). Dismiss a drawer only after it
  has reported an open index: a `dismiss()` before it has mounted is lost, and `ReportDrawer`
  holds such a request until the drawer opens.
