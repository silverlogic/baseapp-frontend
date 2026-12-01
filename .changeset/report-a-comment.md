---
'@baseapp-frontend/components': minor
---

Comments can be reported on web: another user's comment gets a **Report Comment** action that opens
the report flow (type → sub-type → description → summary → confirmation) for that comment. It shows
only when the backend grants `hasPerm(perm: "report")` (baseapp-backend `comments.report_comment`,
false on the user's own comments) and never on a comment posted as the current profile. Needs the
backend where `Comment` implements `ReportsInterface`.

The profile report flow moved out of `profiles` into a new shared **`reports`** module, so profiles,
comments and chats use one implementation:

- **`@baseapp-frontend/components/reports/common`**: `ReportCreateMutationQuery` /
  `useReportCreateMutation`, `ReportTypeListQuery`, `REPORT_STEPS`, `REPORT_MESSAGES` and the
  report-type types. `ReportCreateMutation` now selects `target { reportsCount myReport }`, so the
  reported node updates in the store without a refetch, and `errors`, which are now toasted.
- **`@baseapp-frontend/components/reports/web`**: `ReportDialog` (controlled `open` / `onClose`,
  dialog or bottom drawer) and `ReportButtonWithDialog` (a menu item, now with an optional `label`).
- A report with a sub-type is now created with the sub-type the user picked (for example Fake →
  Scam). It used to be created with the parent type even though the summary showed the sub-type.
  This applies to profile reports too, and the target's `reportsCount` now counts it under the
  sub-type's key.
- `useCommentActions` emits a `report` action when given `onReport`; web `useCommentOptions` and
  `CommentItem` pass it. Native doesn't yet, so its action sheet is unchanged.

The report strings moved from `profiles.report.*` to `reports.*` (`profiles.report.menuItem` stays),
and `profiles.report.alreadyReported` became `reports.alreadyReported` ("You have already reported
this."). Projects that override those ids in their own catalogs need to rename them.
