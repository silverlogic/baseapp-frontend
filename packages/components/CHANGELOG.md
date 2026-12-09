# @baseapp-frontend/components

## 8.1.0

### Minor Changes

- 45d34b3: Show the "Leave without choosing an admin?" dialog based on the server's `ChatRoom.isSoleAdmin` everywhere a group can be left, instead of counting admins among the participants loaded so far (only the first page of members). `useLeaveGroup` and both `LeaveGroupDialog`s accept `participantsCount`, so a sole admin who is also the last participant gets the regular leave copy. `ChatRoomToggleAdminMutation` and `UpdateChatRoomMutation` now refetch `isSoleAdmin`, keeping the flag current after promoting, demoting or removing members. `useCheckIsAdmin`'s `isSoleAdmin` is no longer used by these components and is slated for removal, since it only counts the members loaded so far; read `isSoleAdmin` from the room instead. Requires the backend's `ChatRoomToggleAdminPayload.room` field.

## 8.0.0

### Minor Changes

- Native public profile (BA-3069): `ProfileComponent` now renders another user's profile with
  Follow / Following, Message and a More sheet (Share, Block / Unblock, Report), the designed Block
  drawer and Unblock dialog, and a working Share on the own profile. "Report profile" and "Block and
  report" open the shared `reports/native` `ReportDrawer`.

  - **`@baseapp-frontend/components/profiles/common`**: `useBlockToggleMutation` (toasts "blocked" /
    "unblocked", skips the toast when the payload has no result) and `buildProfileShareUrl`.
  - **`@baseapp-frontend/components/messages/common`**: `useStartChatWithProfile`, the create-or-open
    1:1 room logic shared by the profile's Message button and `CreateRoomListItem`; it disposes the
    in-flight mutation on unmount.
  - **`@baseapp-frontend/components/profiles/native`**: `ProfileActions`, `FollowToggleButton`,
    `MessageButton`, `MoreButton`, `ProfileMoreDrawer`, `BlockDrawer` and `UnblockDialog` under
    `ProfileComponent`; `shareProfile` uses the native share sheet with
    `EXPO_PUBLIC_APP_BASE_URL` (web app origin) as the link base, so apps need that variable.
  - New strings `profiles.blockDrawer.*` and `profiles.profile.*` (en, es, pt).

- 65b9edc: Comments can be reported on native: long-pressing another user's comment shows a **Report Comment**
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

- 65b9edc: Comments can be reported on web: another user's comment gets a **Report Comment** action that opens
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

### Patch Changes

- Updated dependencies [65b9edc]
- Updated dependencies
  - @baseapp-frontend/design-system@5.1.0

## 7.0.2

### Patch Changes

- e107fe1: Translate the strings the new `intl-no-hardcoded-text` / `intl-no-text-constants` ast-grep rules
  found: the native AppBar close label and hint, the group chat image upload toasts, the native group
  member count and the leave-group dialog copy returned by `useLeaveGroup`. `LEAVE_GROUP_DIALOG_TEXT_COPY`
  is deprecated in favour of `LEAVE_GROUP_DIALOG_COPY_MESSAGES`; the unused native `CHAT_TAB_LABEL` is removed.
- Updated dependencies [e107fe1]
  - @baseapp-frontend/design-system@5.0.2

## 7.0.1

### Patch Changes

- 1986d29: Bump `next` from 15.5.28 to 15.5.29 (CVE-2026-119346, CVE-2026-119347, CVE-2026-119348), so
  published installs pick up the patched version.
- Updated dependencies [12067e6]
- Updated dependencies [1986d29]
  - @baseapp-frontend/utils@4.5.1
  - @baseapp-frontend/design-system@5.0.1
  - @baseapp-frontend/authentication@10.0.1
  - @baseapp-frontend/graphql@6.0.1

## 7.0.0

### Patch Changes

- The date helpers in `@baseapp-frontend/utils` take an optional `intl` (and `reference`) so they can
  follow the active locale: `formatRelativeTime` and `formatDateWithDiffNow` stay English when called
  without one (a future timestamp now shows the date instead of "N days ago", and calendar days are
  counted in the intl time zone), and the new `formatTimestamp` and `formatDayLabel` cover comment timestamps
  and day headers. Their messages ship as `utils.date.*` in the utils catalogs, with `INTL_DATE_FORMAT`
  and `INTL_TIME_FORMAT` for the absolute parts. `@baseapp-frontend/i18n`'s `formatRelativeTimeI18n`
  and `formatDateWithDiffNowI18n` delegate to them (the `DATE_MESSAGES` re-export and
  `formatRelativeTimeWithIntl` are gone), and `components` drops its `__shared__/common/dates`
  copy and the `shared.timestamp.*` ids.
- Updated dependencies
  - @baseapp-frontend/utils@4.5.0
  - @baseapp-frontend/authentication@10.0.0
  - @baseapp-frontend/design-system@5.0.0
  - @baseapp-frontend/graphql@6.0.0

## 6.0.2

### Patch Changes

- acdc5dd: Format comment timestamps, chat dates, message day headers and notification ages through `react-intl` on native and web, so they follow the active locale. Native notifications also get their translated messages. The `messages.chatRoomItem.date.*`, `messages.messagesGroup.today` and `messages.shared.yesterday` ids are replaced by the `utils.date.*` messages from `@baseapp-frontend/utils`.
- Updated dependencies [f8a2ed0]
  - @baseapp-frontend/design-system@4.0.2

## 6.0.1

### Patch Changes

- 9ae8537: Support React Native in `@baseapp-frontend/i18n`. `IntlProvider` takes a per-locale `additionalMessages` map, and on
  native `useLocale().setLocale` switches the provider's locale in place instead of reloading. `getCurrentLocale`
  falls back to the device locale when there is no `navigator.language`. Every native component in `components`
  (comments, messages, files, notifications, profiles) and `design-system` (feedback screen, password and social
  inputs, photo library hook) now renders its text through react-intl, with en, es and pt catalogs.
- Updated dependencies [9ae8537]
  - @baseapp-frontend/design-system@4.0.1

## 6.0.0

### Minor Changes

- db2d24d: Translate every web string to English, Spanish and Portuguese through react-intl.
  - `components` and `design-system` web UI render all text via `formatMessage` with ids
    namespaced per module; catalogs ship in `@baseapp-frontend/{components,design-system}/locales`.
    Shared `common/` hooks keep their translated strings (comment action labels), so native
    screens that use them need an `IntlProvider` ancestor too.
  - Default prop strings (e.g. `cancelText`, `placeholder`, `title`) are now translated fallbacks;
    passing the prop still overrides them.
  - `utils`: `getZodMessages(intl)`, `ZOD_MESSAGE_DESCRIPTORS` and the `IntlFormatter` type.
  - `authentication`: intl factories next to every validation schema
    (`getLoginValidationSchema`, `getSignUpValidationSchema`, `getCodeValidationSchema`, …) and a
    new `mfaFormOptions` option on `useLogin`. Existing schema constants are unchanged.
  - Web components that render text now require an `IntlProvider` ancestor (the package test
    providers include one). The provider ships only the `common.*` catalog: merge the
    `locales` exports of `utils`, `design-system`, `components` (and `wagtail`) per locale with
    the app's own and pass the `{ en, es, pt }` map through `additionalMessages`, otherwise
    those strings fall back to English. Setup is documented in `packages/i18n/README.md`.

### Patch Changes

- Updated dependencies [db2d24d]
  - @baseapp-frontend/design-system@4.0.0
  - @baseapp-frontend/utils@4.4.0
  - @baseapp-frontend/authentication@9.0.0
  - @baseapp-frontend/graphql@5.0.0

## 5.0.0

### Major Changes

- 7fef43d: Upgrade zod from 3.25.7 to 4.6.7 and `@hookform/resolvers` from 5.0.1 to 5.9.2. zod 3 is affected
  by CVE-2023-54404 (HIGH), which is only fixed in zod 4.6.6.

  **Breaking:** the exported validation schemas are now zod 4 schemas, and the `validationSchema`
  option of `useChangePassword`, `useResetPassword`, `useRecoverPassword`, `useRequestEmailChange` and
  `useMfaActivateConfirm` expects a zod 4 schema. Consumers that build custom schemas or extend ours
  (including a `zodResolver` passed through `formOptions`) must install zod 4. The `ZodType`-typed options are now typed
  `z.ZodType<Form, Form>`, because zod 4 defaults a schema's input type to `unknown`. See the
  [zod 4 migration guide](https://zod.dev/v4/changelog); the APIs this package uses (`min`, `max`,
  `regex`, `email`, `nonempty`, `refine`, `{ message }`) work unchanged.

### Patch Changes

- Updated dependencies [f9c934f]
- Updated dependencies [7fef43d]
- Updated dependencies [7fef43d]
  - @baseapp-frontend/utils@4.3.1
  - @baseapp-frontend/design-system@3.0.1
  - @baseapp-frontend/authentication@8.0.0
  - @baseapp-frontend/graphql@4.0.0

## 4.0.0

### Major Changes

- ea37437: Comments on mobile can carry file attachments, like on web: attach photos and videos from the
  library or any file from the document picker, watch them upload above the composer, and see (and
  open) a comment's files under it. Editing a comment lists its files with a remove button and accepts
  new ones; as on web, removals delete and uploads attach right away.

  **Breaking:** `FileUploadProgress.file` is now typed `UploadSource` instead of `File`, because a
  native upload has no `File`. A web `File` passed in is wrapped automatically and its `name`, `size`
  and `type` read the same; code that read `File`-only members off `fileProgress.file` (`slice`,
  `lastModified`, passing it to `URL.createObjectURL`) has to keep its own reference to the original
  file instead.

  The upload pipeline is now shared across platforms instead of being web-only:
  - **`UploadSource`**: every upload entry point (`uploadFile`, `addFile`, `handleFilesSelected`)
    accepts a web `File` or an `UploadSource` (`name`, `size`, `type`, `readChunk(start, end)`,
    optional `dispose()`). Chunks are read lazily inside the concurrency slot, so a native upload holds
    at most `MAX_CONCURRENT_CHUNKS` chunks in memory, and a retried chunk reuses the bytes it already
    read. `dispose` runs when an upload leaves the store.
  - A chunk whose upload was paused or removed during a retry backoff no longer starts a new request,
    and `clearScope` now aborts the uploads it removes.
  - **`filterSelectedFiles`** / **`describeRejectedFiles`**: the count/size/type rules both pickers
    apply. Size and type are only checked when given (the backend enforces its own limits and the
    error is toasted). The web file input now also drops files whose type is outside a given
    `acceptedFileTypes` (the `accept` attribute alone can be bypassed from the OS picker).
  - **`COMMENT_FILE_ATTACHMENT_LIMITS`** (`comments/common`): `{ maxFiles: 5 }`, shared by web and
    mobile.
  - **`files/native`**: `useNativeFilePicker`, `createNativeUploadSource`, `UploadingFilesList`,
    `AttachedFilesList`, `EditableFilesList`, `FileChip`. A picked file's name gets the extension its
    type implies when it has none, and a HEIC photo the picker converted to JPEG is renamed `.jpg`,
    since the backend types files by extension.
  - Native `SocialInput` takes `SocialUpsertActionsProps`, and `SocialInputDrawer` takes a `Footer`
    that the sheet grows to fit (`Placeholder` gets the matching `footerHeight`).
  - `@baseapp-frontend/design-system`: native `AttachmentIcon`.

### Patch Changes

- 42adc28: Support the backend's anonymous uploads and private files. The upload hooks keep the
  `uploadToken` an anonymous upload gets at initiation and send it back on complete and abort
  (`X-File-Upload-Token`) and on `fileAttachToTarget` (`uploadTokens`); logged-in uploads are
  unchanged. `AttachedFileItem` disables Download when the file has no `url`, which private files
  return for viewers without access.
  With `autoAttach: false`, `onUploadComplete` also receives the upload tokens of the files
  (`(fileRelayIds, uploadTokens)`), since the files leave the upload store before the caller attaches them.
- 2dfb84d: Files that finish uploading after a retry or resume are now attached to their target when
  `autoAttach` is on (e.g. editing a comment on web). Before, only files that finished in the
  original batch were attached: the retry/resume buttons run their own `useChunkedUpload`, so the
  upload completed but was never attached and disappeared on reload. `useFileUploadLogic` now picks
  completed uploads in its target's scope up from the upload store, and removes them from the store
  once attached so they no longer show as a duplicate chip.
  An attach that fails is not resent automatically; it is retried with the next upload the user
  starts, so a persistent error no longer resends the mutation on every render.
  An attach the server rejects (errors in the mutation payload) is handled the same way: the file
  stays listed and is retried with the next upload, instead of being dropped.
  With `autoAttach: false`, uploads that finish through retry or resume are now reported to the caller
  too, through `onUploadComplete([fileRelayId], uploadTokens)`, and an upload finishing during a batch
  is no longer dropped unreported when the batch clears its own files.
- 5a244bc: Support relative API addresses, so one web deployment can serve several hosts that each call the API on their own host (for example one subdomain per customer). Setting `NEXT_PUBLIC_API_BASE_URL=/v1`, `NEXT_PUBLIC_RELAY_ENDPOINT=/graphql` and `NEXT_PUBLIC_WS_RELAY_ENDPOINT=/graphql` makes the browser call the host the page is on, including the GraphQL websocket (`ws(s)://<page host>/graphql`, resolved at each connection attempt). Server-side calls (SSR, route handlers, middleware token refresh), which have no page address, go to the new server-only `INTERNAL_API_ORIGIN` (e.g. `http://web:8000`) and send the incoming request's host as `X-Forwarded-Host`, plus its `X-Forwarded-Proto` / `X-Forwarded-Protocol` when present, so the API knows which host the user is on; they throw a clear error when `INTERNAL_API_ORIGIN` is missing. This covers `baseAppFetch` (and with it Relay's `httpFetch` and `loadSerializableQuery`), the axios instances, `getAccessToken` and `preAuthenticateJWT` (both now take an optional `{ host }` to override the forwarded host). New helpers: `resolveApiUrl`, `resolveWebSocketUrl`, `getWebSocketClientUrl` and `isRelativeUrl`. Absolute addresses behave exactly as before, with no added headers, so existing projects need no change. The profile share link follows the same rule: a relative `NEXT_PUBLIC_APP_BASE_URL` (e.g. `/`) makes it use the host the user is on; absolute and unset values copy what they did before.
- Updated dependencies [5a244bc]
- Updated dependencies [ea37437]
  - @baseapp-frontend/utils@4.3.0
  - @baseapp-frontend/graphql@3.0.0
  - @baseapp-frontend/authentication@7.0.0
  - @baseapp-frontend/design-system@3.0.0

## 3.0.1

### Patch Changes

- fee7012: Comment attachments accept any file type (videos included) and any size. The comment composer and
  comment edit no longer restrict uploads to PNG/JPG/PDF up to 100MB, and `useFileSelect` /
  `FileUploadDropzone` no longer default to a 100MB cap; pass `maxFileSize` / `acceptedFileTypes` to
  restrict them. Limits are left to the backend (`MAX_FILE_UPLOAD_SIZE`): when it rejects an upload,
  its reason is shown on the file and in an error toast instead of axios' generic "Request failed with
  status code 400". This includes a rejected part upload: `uploadChunk` keeps the response body
  and `uploadChunks` passes it on after its retries. `FileUploadDropzone` treats only an omitted
  `maxFileSize` as unlimited, so an explicit `0` is enforced. `formatFileSize` now reports gigabytes.
  A non-JSON error body (e.g. a proxy's HTML error page) shows the generic message instead of its
  first character, and nested DRF errors show their first message instead of `[object Object]`.
- 5ee95e2: `File.fileSize` is a `BigInt` in the GraphQL schema, so files over 2 GB report their size. The
  shared Relay config maps `BigInt` to `number`, keeping `fileSize` typed as a number.
  - @baseapp-frontend/authentication@6.0.1
  - @baseapp-frontend/design-system@2.1.2
  - @baseapp-frontend/graphql@2.0.2
  - @baseapp-frontend/utils@4.2.1

## 3.0.0

### Major Changes

- 649fb4f: **Breaking:** the payments components take destinations instead of click handlers, so
  they render links rather than buttons that push. Links prefetch on hover and give a
  client-side transition; every one of these destinations is known at render, so none of
  them needed a handler.
  - `SubscriptionCard`: `onManageClick` / `onSubscribeClick` → `manageHref` /
    `subscribeHref`
  - `ConfirmationSubscriptionModal`: `planDetails` → `planDetailsHref`. A project passing
    its own modal to `CheckoutComponent` has to update its props to match.
  - `FreePlanComponent`: `onPlanChange` → `planChangeUrl` (internal, listed for
    completeness)

  `AvailableSubscriptions` and `CheckoutComponent` are unchanged — they still take
  `manageSubscriptionUrl` and `planDetailsUrl`, so a project using only those needs no
  change.

- 00a421e: **Breaking:** thumbnail fields resolve to a `String` URL instead of an object, so every
  Relay document that selected a sub-field on one of them has to drop its selection set.
  This needs the matching backend, where `ThumbnailField` now returns a `String` — an older
  backend paired with this version (or the reverse) fails Relay compilation rather than
  failing at runtime.

  Affected fields: `image(width:, height:)`, `avatar(width:, height:)` and
  `bannerImage(width:, height:)` on every type exposing them.

  Migration — in your own GraphQL documents:

  ```graphql
  # before
  image(width: 100, height: 100) {
    url
  }

  # after
  image(width: 100, height: 100)
  ```

  and wherever you read the value:

  ```ts
  // before
  src={profile.image?.url}
  // after
  src={profile.image ?? undefined}
  ```

  Relay compilation fails loudly on anything missed (`Expected no selections on scalar
field 'image' of type 'Profile'`), so `pnpm relay` locates every remaining site.

  Fragments updated in this package, for reference when diffing a fork:
  `ActivityLogsFragment`, `CommentItem`, `ContentPostImage`, `AddContactToGroupItem`,
  `MessagesList`, `RoomTitle`, `SingleChatDetailsFragment`, `NotificationItem`,
  `InviteMembersSearch`, `ProfileComponent`, `ProfileItem`.

  Mock payloads in tests and stories need the same treatment — a fixture still shaped
  `image: { url }` normalises to `undefined` and the component silently renders nothing
  rather than failing.

## 2.1.5

### Patch Changes

- edeea97: Fix unsent message text carrying over to another conversation. `ChatRoom` kept the same `SendMessage` form mounted when the selected room changed, so a draft typed in one chat stayed in the input (with the send button active) after switching, and sending it posted to the wrong room. Unsent messages are now saved per room and per profile by the new `useMessageDraft` hook: in `localStorage` on web (`SendMessage`) and in `AsyncStorage` on mobile (`MessageCreate`). Each room restores its own draft when it's opened again, including after a page reload or an app restart, and the draft is cleared once the message is sent or the text is deleted. `ChatRoom` keys `SendMessage` by `roomId` so a room you haven't typed in opens with an empty box. `@react-native-async-storage/async-storage` is now a dependency of `@baseapp-frontend/components`. `SocialInput` now reads both `formState.isValid` and `formState.isDirty` on every render, so its send button enables for a restored draft even when the room mounts inside a suspended boundary.

## 2.1.4

### Patch Changes

- Updated dependencies [30e9160]
  - @baseapp-frontend/design-system@2.1.2

## 2.1.3

### Patch Changes

- 9229430: Allow scrolling through long biographies on native profile screens. `ProfileComponent` rendered inside a non-scrolling `PageViewWithHeader`, so a long bio pushed the Edit/Share actions below the screen edge with no way to reach them. It now renders in the design-system `ScrollView` (`avoidKeyboard={false}`, since the screen has no inputs), with the horizontal and bottom padding moved to a `flexGrow: 1` content container so short profiles still fill the screen.

## 2.1.2

### Patch Changes

- be2d578: Fix the native chat rooms list not resting at the bottom, leaving its last card untappable with 20+ rooms. `InfiniteScrollerView` sized its container with `height: '100%'`, which resolves against the whole parent rather than the space left over — and on the Messages screen the list is the last child of a flex column that also holds the title, search input and tabs, so its scroll viewport ran past the bottom of the screen. iOS caps scrolling at `contentHeight - viewportHeight`, making that overhang unreachable: the list snapped back short of the end and the final cards sat below the device edge. The container now uses `flex: 1` so it takes only the remaining space, which also fixes the same overflow in the add-contact-to-group list (previously papered over with a 40px content padding); `CreateRoomList` and `NotificationsList` pin the height in their own wrappers and are unaffected. The list's own footer spacer supplies the gap below the last card.
- 7a55042: Fix group member selection going out of sync with the actual group. `GroupDetailsPage` wrote the viewed group's members into the app-wide group-chat store and never cleared them, so the new group flow rendered those members pre-checked and disabled; it now clears the draft on unmount. It also only wrote that context on mount, while the add-members and edit-group screens reset the store when they finish and leave it mounted underneath — so after adding a member once, reopening "Add members" lost the room id ("Room ID is missing") and showed existing members as unselected. The context is now re-established on focus, `UpdateChatRoomMutation` returns `participantIds` so newly added members are reflected right away, and `resetGroupChat` clears `roomId` (it was missing from the initial state, so Zustand's shallow merge left it behind). `setExistingParticipants` and `setRoomId` now no-op when the value is unchanged, so re-establishing the context on focus does not re-render every store consumer on each incoming message.
- 103adad: Fix formatted text in received chat messages being unreadable. The shared `Markdown` inline-code highlight is a light surface, so on the dark bubble of a received message the light text sat on a light highlight; `MessageContent` now uses a translucent grey highlight for inline code in received messages. The chat rooms list preview also strips the inline HTML tags the markdown editor emits (e.g. underline as `<u>`), so it shows `HEllo` instead of `<u>HEllo</u>`.
- Updated dependencies [be2d578]
- Updated dependencies [99086c8]
  - @baseapp-frontend/design-system@2.1.1
  - @baseapp-frontend/graphql@2.0.2

## 2.1.1

### Patch Changes

- Web Add contact to multiple groups

## 2.1.0

### Minor Changes

- React Native comments, sharing all logic with web through a common hook layer.

  **Native (`comments/native`)**: full comments experience — create, reply (with thread auto-expand after submitting), edit and delete via a long-press action sheet gated on permissions, pin/unpin with a pinned-first re-sort, infinite scrolling, a thread-depth cap, a single morphing bottom composer (`BaseComments` + `useCommentComposer` over one always-mounted `SocialInputDrawer`), and tappable author avatar/name that open the profile (navigates only when the profile has a registered `urlPath`).

  **Shared logic (`comments/common`)**: the behavior both platforms consume now lives in common hooks — `useCommentCreateForm` / `useCommentUpdateForm` (form + submit, connection-id derivation, `setFormRelayErrors`, reset-on-success, optional mentions), `useCommentItem` (replies expansion with a consume-once auto-expand signal, reply targeting, deletion, profile URL), `useCommentActions` (headless share/pin/edit/delete descriptors owning the pin mutation), an extended `useCommentList` (`comments`, stable `refetchWithOrder`), and utils (`getCommentsConnectionId`, `getNextClientMutationId`, `toCommentEditTarget`). The `CommentReplyProvider` store is platform-neutral (generic `commentItemRef`), gains `editingComment` (mutually exclusive with reply mode) and `commentIdToExpand`, and `useCommentReply` accepts a selector for per-item subscriptions.

  **Web**: `CommentCreate`, `CommentUpdate`, `CommentItem`, and `useCommentOptions` are now thin UI layers over the shared hooks — props and behavior unchanged.

  Native `CommentsListProps`/`CommentItemProps` no longer accept `onReply`/`onLongPress`/`commentIdToExpand`/`onEdit`/`target` (reply targeting and the action sheet flow through the reply store and `CommentActionsProvider`), and native `CommentItem` must render inside `Comments`/`BaseComments`.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@2.1.0

## 2.0.3

### Patch Changes

- 57ab98e: Prevent sending messages that contain only whitespace: reject markdown-escaped whitespace-only bodies (e.g. `&#x20;`) in the social upsert validation schema and run validation on the native MessageCreate submit

## 2.0.2

### Patch Changes

- Updated dependencies [5200c84]
- Updated dependencies [087d0b5]
  - @baseapp-frontend/design-system@2.0.1
  - @baseapp-frontend/utils@4.2.1
  - @baseapp-frontend/authentication@6.0.1
  - @baseapp-frontend/graphql@2.0.1

## 2.0.1

### Patch Changes

- RN add contact to multiple Groups

## 2.0.0

### Patch Changes

- 007b2ae: Replace the per-module one-off Relay error handling in mutation hooks (messages, profiles, notifications, comments) and in `InviteMemberDialog`/`BlockButtonWithDialog` with the shared helpers from `@baseapp-frontend/utils` (`sendMutationErrorToast` / `getMutationErrorMessage`). Behavior notes:
  - Error toasts show the first error message instead of one toast per message.
  - Hooks whose GraphQL documents select `errors { field messages }` but previously ignored them now surface those payload errors: chat create (1:1 and group), chat delete/unread/archive message flows, `profileUserRoleUpdate`, and the leave-group flow. Hooks whose payload errors are already form-handled by their components (send/edit message, chat room update, organization create, comment create/update) stay transport-only to avoid double display.
  - `ReadMessages` stays transport-only on purpose: it fires passively from `useEffect`s, so payload validation errors would surface as unattributable toasts during navigation.
  - `useCreateChatRoomMutation` no longer activates the chat room (`setChatRoom`) on an error response, and `GroupChatCreate` drops its duplicate generic toast (the hook now toasts the specific message; field errors still map to the form).
  - `RemoveMember` no longer shows "Member removed successfully" when the mutation completes with top-level GraphQL errors.
  - `BlockButtonWithDialog` no longer closes the dialog and toasts success when the mutation returns transport errors.

- c2f042d: Fix React console warnings in web components by filtering non-DOM props through shouldForwardProp, correcting invalid CSS values, adding missing list keys, and fixing FileUploadButton prop forwarding
- Updated dependencies [007b2ae]
- Updated dependencies [c2f042d]
  - @baseapp-frontend/utils@4.2.0
  - @baseapp-frontend/design-system@2.0.0
  - @baseapp-frontend/authentication@6.0.0
  - @baseapp-frontend/graphql@2.0.0

## 1.8.0

### Minor Changes

- feat: member invite dialog for ProfileMembers
  - Add an "Add Member" flow: a dialog with an `allProfiles` typeahead (results in a portaled Popper) plus removable chips for selected profiles and free-text emails.
  - Existing profiles are added via `profileUserRoleCreate(usersIds)`; typed emails go through `profileSendInvitation`.
  - Gated on the new `canAddMember` permission.
  - Newly added/invited members are prepended into the list via Relay's `@prependNode` connection directive instead of refetching.
- feat: expired-invitation handling in ProfileMembers
  - Extend `MemberItemFragment` with `invitedEmail` and `invitationExpiresAt`.
  - Add `ResendInvitation` (`profileResendInvitation`) and `CancelInvitation` (`profileCancelInvitation`) mutations.
  - Render expired invitations in the members list — including email-only invites with no account — with an "Expired" label and an action dropdown (Resend Invitation / Remove); dialogs lifted to fragment level.

## 1.7.0

### Minor Changes

- feat: shared flat-page components for web and native
  - Add a `pages` module split across web and native over the shared `pages/common` fragments/queries, exported at `@baseapp-frontend/components/pages/web` and `@baseapp-frontend/components/pages/native`.
  - `pages/web` `PageComponent` renders the page title, admin edit/delete links, the Markdown body, and comments.
  - `pages/native` `PageComponent` renders the page title and HTML body via `@native-html/render`, with tightened block spacing and web-like margin collapsing; anchor taps route internal `/…` paths through expo-router and open only allow-listed external schemes (`http(s)`, `mailto`, `tel`).
  - Add `@native-html/render`, `highlight.js`, and `rehype-highlight` dependencies.
- feat: native "go to profile" navigation in messages
  - Add the `getProfilePath` helper (prefers the profile's `urlPath`, falls back to `/profile/:id`).
  - Expose the other participant's profile `urlPath` and `id` on `RoomTitleFragment`.
  - Wire "go to profile" from the chat list, chat room, single-chat details, and group member options.

## 1.6.1

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/graphql@1.4.3

## 1.6.0

### Minor Changes

- fix: include groups in active/unread chat tabs and overlay tab loading spinner
  - Drop `defaultValue: false` on `isGroup` in `RoomsListFragment` so unset means "no filter" (returns both group and non-group rooms).
  - In `AllChatRoomsList`, send `isGroup: true` only on the Groups tab and `null` on Active / Unread / Archived, so groups also appear in those tabs.
  - Update `useRoomListSubscription` connection matcher to treat a `null`, `isGroup` on a stored connection as "match any room", so newly arrived group rooms slot into Active / Unread / Archived connections.
  - Render the tab loading `CircularProgress` overlaid on top of the tab label (LoadingButton-style) instead of pushing it to the side, keeping the tab width stable while refetching.

## 1.5.26

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@5.1.3
  - @baseapp-frontend/utils@4.0.9
  - @baseapp-frontend/graphql@1.4.2
  - @baseapp-frontend/design-system@1.2.13

## 1.5.25

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@5.1.2
  - @baseapp-frontend/design-system@1.2.12
  - @baseapp-frontend/utils@4.0.8
  - @baseapp-frontend/graphql@1.4.1

## 1.5.24

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/graphql@1.4.0

## 1.5.23

### Patch Changes

- Add `useFormMentions` hook and `withMentionsInSocialInputProps` helper for wiring `MarkdownEditorField` mentions into `SocialInput`-based forms.
- Comments, messages, and content-feed mutations now thread `mentionedProfileIds` through their submit payloads.
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.11
  - @baseapp-frontend/utils@4.0.7
  - @baseapp-frontend/authentication@5.1.1
  - @baseapp-frontend/graphql@1.3.10

## 1.5.22

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.2.10

## 1.5.21

### Patch Changes

- Add Extra Centered Header component

## 1.5.20

### Patch Changes

- Make notifications subscription customizable
- Fix duplicate Older divider when mark as read

## 1.5.19

### Patch Changes

- Use `Mardown` componentes on `comments`, `messages` and `content-feed` modules.
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.9

## 1.5.18

### Patch Changes

- Export MarkAllAsReadButton and EmptyState

## 1.5.17

### Patch Changes

- `ActionsOverlay` wont open if there is no option available (e.g. unlogged users)
- `CommentsList` returns `EmptyState` when no comments exist.
- `SocialInput` have the `mode` set to `plain-text`.
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.8

## 1.5.16

### Patch Changes

- Improve Notifications Customization"

## 1.5.15

### Patch Changes

- ReactionButton know accepts an optional `onClick` prop.

## 1.5.14

### Patch Changes

- Make comments more flexibe
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.7

## 1.5.13

### Patch Changes

- Creates a resuable hook `useFollowToggle` and simplify `FollowToggleButton`. Create `formatFollowCount` and removes numbro dependency.

## 1.5.13

### Patch Changes

- Added the `useRequestEmailChange` hook and some icons and illustrations.
- Updated dependencies
  - @baseapp-frontend/authentication@5.1.0
  - @baseapp-frontend/graphql@1.3.9

## 1.5.11

### Patch Changes

- Fixed infinite loop issue in `ProfileComponent`, added border prop to `AvatarWithPlaceholder` component
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.6

## 1.5.10

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.2.5

## 1.5.9

### Patch Changes

- Remove member from group on mobile

## 1.5.8

### Patch Changes

- Group chat updates on mobile

## 1.5.7

### Patch Changes

- Allow disabling the sidebar footer (`NavAccountSection`).

## 1.5.6

### Patch Changes

- Improve CustomAppBarProps

## 1.5.5

### Patch Changes

- Add chevron icon customizations
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.4

## 1.5.4

### Patch Changes

- Introduces an opt-in alternative navbar layout for `BaseApp`, controlled by the `enableHeader` prop on `NavigationLayout` (defaults to `true`). When `enableHeader` is set to `false`, the top header is hidden on desktop viewports and the profile and notification components are moved into the sidebar. Mobile and tablet viewports continue to show the header regardless of this setting. This is not a breaking change—existing behavior is preserved by default.
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.3

## 1.5.3

### Patch Changes

- Add Toggle group admin feature
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.2

## 1.5.2

### Patch Changes

- Add RN single chat details
- Updated dependencies
  - @baseapp-frontend/design-system@1.2.1

## 1.5.1

### Patch Changes

- Refactor to profile settings to have permission checking, static routes for each tab and utilize preloaded queries

## 1.5.0

### Minor Changes

- Navigation components now support extended customization through new optional properties for drawer configuration, slot customization, and toggle button styling, enabling more flexible navigation component theming and behavior configuration.

## 1.4.20

### Patch Changes

- Added Group Chat creation and Groups Tab

## 1.4.19

### Patch Changes

- Add basic members list

## 1.4.18

### Patch Changes

- Add group details to RN
- Add Leave group feature
- Add Mark as unread
- Updated dependencies
  - @baseapp-frontend/design-system@1.1.9

## 1.4.17

### Patch Changes

- Updated group chat editing to improve UX for adding and removing members

## 1.4.16

### Patch Changes

- Notifications shows actor's information correctly

## 1.4.15

### Minor Changes

- Added roomslist components and illustrations

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.1.8

## 1.4.14

### Patch Changes

- Consolidated hardcoded role values to use centralized constants for improved consistency and maintainability. Also updated component property naming for improved code clarity.

## 1.4.13

### Patch Changes

- Update `react`, `react-dom` and `next` versions due to `CVE-2025-55183` and `CVE-2025-55184`.
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.7
  - @baseapp-frontend/design-system@1.1.7
  - @baseapp-frontend/graphql@1.3.8
  - @baseapp-frontend/utils@4.0.6

## 1.4.12

### Patch Changes

- Improved error handling for profile and organization creation workflows. Validation errors now display as field-specific alerts and a dismissible notification, providing clearer feedback during form submission failures

## 1.4.11

### Patch Changes

- Added graphql queries for notifications, profile and pages

## 1.4.10

### Patch Changes

- Improved handle formatting with consistent @ display, updated avatar visuals, and added shared utilities for broader use
- Updated dependencies
  - @baseapp-frontend/design-system@1.1.6

## 1.4.9

### Patch Changes

- Update `react`, `react-dom` and `next` versions due to `CVE-2025-55182` and `CVE-2025-66478`.
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.6
  - @baseapp-frontend/design-system@1.1.5
  - @baseapp-frontend/graphql@1.3.7
  - @baseapp-frontend/utils@4.0.5

## 1.4.8

### Patch Changes

- Fix for posts images being deformed if too big

## 1.4.7

### Patch Changes

- Updated messages to show additional detail regarding chat participant in non group chats
- Updated dependencies
  - @baseapp-frontend/design-system@1.1.4

## 1.4.6

### Patch Changes

- update to comments, posts, messages and reactions to show the current profile selected for these interactions
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.5
  - @baseapp-frontend/graphql@1.3.6
  - @baseapp-frontend/utils@4.0.4
  - @baseapp-frontend/design-system@1.1.3

## 1.4.5

### Patch Changes

- Hide block and report buttons for own profile, to prevent self-blocking and reporting

## 1.4.4

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@5.0.4
  - @baseapp-frontend/design-system@1.1.2
  - @baseapp-frontend/utils@4.0.3
  - @baseapp-frontend/graphql@1.3.5

## 1.4.3

### Patch Changes

- moved dependencies from package.json to pnpm-workspace.yaml catalog
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.3
  - @baseapp-frontend/design-system@1.1.1
  - @baseapp-frontend/graphql@1.3.4
  - @baseapp-frontend/utils@4.0.2

## 1.4.2

### Patch Changes

- Fix UI incosistency for the `ProfileSettingsComponent` during page refreshes.
- Remove incorrect border showing on the AccountPopover menu when the `SwitchProfileMenu`component is `null`.
- Allow `SwitchProfileMenu`to be `null` (useful for opting-out of that feature).

## 1.4.1

### Patch Changes

- User Deletion - Remove User Info from Messages

## 1.4.0

### Minor Changes

- Switch to just-in-time compilation strategy using package exports.
- Remove legacy build/watch scripts.
- Update documentation.

- Updated dependencies
  - @baseapp-frontend/design-system@1.1.0

## 1.3.0

### Minor Changes

- Implements native version for `useRoomListSubscription` hook to subscribe and unsubscribe based on the application's state — e.g., when the app goes inactive and then returns to the foreground

## 1.2.9

### Patch Changes

- Updating minor version of MUI packages, adjust typing of SelectChangeEvents to stay compatible
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.21

## 1.2.8

### Minor Changes

- Improved the `useMessagesListSubscription` hook to subscribe and unsubscribe based on the application's state — e.g., when the app goes inactive and then returns to the foreground, or vice versa.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.0.1
  - @baseapp-frontend/authentication@5.0.2
  - @baseapp-frontend/design-system@1.0.21
  - @baseapp-frontend/graphql@1.3.3

## 1.2.7

### Minor Changes

- Abstract `useMessagesListSubscriptionOnRn` hook to native interface so it doesn't break web version due to import problems.

## 1.2.6

- Implements a new hook: `useMessagesListSubscriptionOnRn`
- Handles real-time message updates via GraphQL subscription (chatRoomOnMessage)
- Automatically subscribes/unsubscribes on screen focus using expo useFocusEffect. Ensures clean disposal of the subscription to avoid memory leaks or duplicate events
- Uses Relay's ConnectionHandler.getConnectionID and append new messages to the proper connection

## 1.2.5

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.0.21
  - @baseapp-frontend/authentication@5.0.1

## 1.2.4

### Minor Changes

- Remove setProfileExpoStorage from web component ProfileSettingsComponent

## 1.2.3

### Patch Changes

- Update config so websockets works properly on Native
- Fix Error msg when missing ChatRoomProvider
- Updated dependencies
  - @baseapp-frontend/graphql@1.3.1

## 1.2.2

### Patch Changes

- Fix component tests after dependencies update.
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.1
  - @baseapp-frontend/design-system@1.0.19

## 1.2.1

### Patch Changes

- Content Feed Posts list with images and reactions

## 1.2.0

### Minor Changes

- Refactored navigation system (`Header`, `AccountMenu`, `NavMini`, `NavVertical`) to use `useUISettings` hook
- Migrated a few functions due to breaking changes in the authentication package
- Updated `zustand` providers to match the latest version
- Updated several dependencies, including `react`, `zod`, and `zustand`to the latest versions
- Updated dependencies
  - @baseapp-frontend/authentication@5.0.0
  - @baseapp-frontend/utils@4.0.0
  - @baseapp-frontend/graphql@1.3.0
  - @baseapp-frontend/design-system@1.0.18

## 1.1.2

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.0.17

## 1.1.1

### Patch Changes

- Added report option for profiles
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.16

## 1.1.0

### Minor Changes

- Restructure several components from the `messages` module to make it more customizable.

## 1.0.36

### Patch Changes

- Customizable Styles for Main Page Area

## 1.0.35

### Patch Changes

- create MessageList, messageItem, ChatRoom and MessagesGroup storybook

## 1.0.34

### Patch Changes

- Content Feed creation page and Dropzone Improvements
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.15

## 1.0.33

### Patch Changes

- Add optimistic updates to reaction button

## 1.0.32

### Patch Changes

- Disables link for navigation elements with children and fixes vertical alignment

## 1.0.31

### Patch Changes

- Unify test and storybook providers
- Updated dependencies
  - @baseapp-frontend/authentication@4.2.2
  - @baseapp-frontend/design-system@1.0.14
  - @baseapp-frontend/graphql@1.2.7
  - @baseapp-frontend/utils@3.1.6

## 1.0.30

### Patch Changes

- Native: Dividing notifications into unread/read

## 1.0.29

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.0.13

## 1.0.28

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@4.2.1
  - @baseapp-frontend/design-system@1.0.11

## 1.0.27

### Patch Changes

- Add infinite scroller functionality to RN notifications list
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.10

## 1.0.26

### Patch Changes

- Use optimistic update when sending message

## 1.0.25

### Patch Changes

- Forward LogoProps to make them customizable

## 1.0.24

### Patch Changes

- Add user activities to the Activity Log
  - updated dependencies
    - @baseapp-frontend/components

## 1.0.23

### Patch Changes

- Refactor AccountPopover and improve some tests

## 1.0.22

### Patch Changes

- Add NotificationsList and NotificationBellWithBadge to native components
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.9

## 1.0.21

### Patch Changes

- Change `Link` component in `NavItem`, to use Link from next/link instead of Material UI Link.
- Change `Header` border bottom from dashed to solid

## 1.0.20

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@4.1.9

## 1.0.19

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.0.8

## 1.0.18

### Patch Changes

- Moved ProfileSettingsComponent and related queries and mutations from `baseapp-frontend-template`
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.7

## 1.0.17

### Patch Changes

- Fix image path handling for profile images
- Updated dependencies
  - @baseapp-frontend/authentication@4.1.8

## 1.0.16

### Patch Changes

- Fix Group creation and details on landscape mode

## 1.0.15

### Patch Changes

- Clickable profile on comments

## 1.0.14

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@4.1.7

## 1.0.13

### Patch Changes

- Remove `ProfileSettingsComponent` Appbar, it should now use `AppbarNavigationLayout` layout when it's rendered on a page route.
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.6

## 1.0.12

### Patch Changes

- add filter by date to the module activity log. Filter as a modal on desktop and swap on mobile. Filtering can be don by start and/or end date

## 1.0.11

### Patch Changes

- Implementing Remove Profile Members

## 1.0.10

### Patch Changes

- Enable adding a member to an existing group
- Refactor member and contacts list into a reusable component
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.5

## 1.0.9

### Patch Changes

- Enabled deletion of chat room messages

## 1.0.8

### Patch Changes

- Limit group name length
- Use ellipsis to prevent text overflow

## 1.0.7

### Patch Changes

- Enhanced the SocialInput component by introducing an optional keydown handler prop. This update enables custom keyboard event handling, with default behavior triggering submission on CTRL + Enter.

## 1.0.6

### Patch Changes

- Fix mobile vertical nav bar height

## 1.0.5

### Patch Changes

- Clean up the three dot menu in the chat header (do not display the option to leave a non-group chat, implement archiving chats from there)

## 1.0.4

### Patch Changes

- Implement a snackbar component with a 'progress bar' indicating the remaining time before it automatically disappears
- Updated dependencies
  - @baseapp-frontend/design-system@1.0.4
  - @baseapp-frontend/utils@3.1.5
  - @baseapp-frontend/authentication@4.1.6
  - @baseapp-frontend/graphql@1.2.6

## 1.0.3

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.1.4
  - @baseapp-frontend/authentication@4.1.5
  - @baseapp-frontend/design-system@1.0.3
  - @baseapp-frontend/graphql@1.2.5

## 1.0.2

### Patch Changes

- Fix release with catalogs.

## 1.0.1

### Patch Changes

- Fix `changeset` auto release.

## 1.0.0

### Major Changes

- Rearrange each `module` code into folders, `common` for multi-platform code, `native` for native code and `web` for web code.
- Transpile and bundle the package code using `babel`, `tsup` and `tsc`.
- Migrate native `profile` components from the template into this package.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@1.0.0
  - @baseapp-frontend/utils@3.1.3
  - @baseapp-frontend/authentication@4.1.4
  - @baseapp-frontend/graphql@1.2.4

## 0.0.58

### Patch Changes

- Add missing `AccountPopoverProps` to the `AccountMenu` component.
- Making sure conditonal render works on the `AccountMenu` component.

## 0.0.57

### Patch Changes

- add filter by user name

## 0.0.56

### Patch Changes

- Added leave group chat feature

## 0.0.55

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.34

## 0.0.54

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.33

## 0.0.53

### Patch Changes

- Implement system messages

## 0.0.52

### Patch Changes

- Added a popover menu for action options in the ActionsOverlay component.
- Introduced message update functionality with edit mode.
- Implemented hover overlay modes for enhanced action display.
- Introduced new DefaultHoverOverlay and ThreeDotsMenuHoverOverlay components for action overlays.

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.32

## 0.0.51

### Patch Changes

- Added search bar to members list. User can search for members by first name, last name and email.

## 0.0.50

### Patch Changes

- Update mock files.
- Updated dependencies
  - @baseapp-frontend/authentication@4.1.3
  - @baseapp-frontend/design-system@0.0.31
  - @baseapp-frontend/graphql@1.2.3
  - @baseapp-frontend/utils@3.1.2

## 0.0.49

### Patch Changes

- Removing chat room members
- Updated dependencies
  - @baseapp-frontend/graphql@1.2.2

## 0.0.48

### Patch Changes

- Chatroom search fixed

## 0.0.47

### Patch Changes

- Group details and group edit page added
- Updated dependencies
  - @baseapp-frontend/utils@3.1.1
  - @baseapp-frontend/authentication@4.1.2
  - @baseapp-frontend/design-system@0.0.30
  - @baseapp-frontend/graphql@1.2.1

## 0.0.46

### Patch Changes

- Create base activity log components for list page

## 0.0.45

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@4.1.1

## 0.0.44

### Patch Changes

- Add `expo` and `react-native` mock files.
- Updated dependencies
  - @baseapp-frontend/authentication@4.0.7
  - @baseapp-frontend/graphql@1.2.0
  - @baseapp-frontend/utils@3.1.0
  - @baseapp-frontend/design-system@0.0.28

## 0.0.43

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.28

## 0.0.42

### Patch Changes

- Update `zod` from 3.23.8 to 3.24.1
- Updated dependencies
  - @baseapp-frontend/authentication@4.0.7

## 0.0.41

### Patch Changes

- Added FollowToggle button
- Moved BlockButtonWithDialog, ProfileComponent and related queries and mutations from baseapp-frontend-template
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.27

## 0.0.40

### Patch Changes

- Refactors the `notification` module so it is easier to add or modify existing notification types.
- Implement reaction notification.

## 0.0.39

### Patch Changes

- Improve unread Badge and unread divider behavior

## 0.0.38

### Patch Changes

- Add the ability to create new chat groups.
- Fix a few height bugs on Virtuoso lists.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.26

## 0.0.37

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.0.5
  - @baseapp-frontend/authentication@4.0.6
  - @baseapp-frontend/design-system@0.0.25
  - @baseapp-frontend/graphql@1.1.15

## 0.0.36

### Patch Changes

- Graphql mutation for unreading chats introduced
- Graphql field unreadMessagesCount is replaced by a count field on unreadMessages (which also has a markedUnread field)

## 0.0.35

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/graphql@1.1.14

## 0.0.34

### Patch Changes

- Implement change role functionality on members section

## 0.0.33

### Patch Changes

- Introduces a chat header, which displays the profile image and name of the other person in a one-on-one chat and the group picture, group name and member count in a group chat

## 0.0.32

### Patch Changes

- Added unarchiving chat room UX updates (icon and label change)
- Added archiving/unarchiving chat rooms functionality
- Enhanced ChatRoomItem with isInArchivedTab and isInUnreadTab props
- Updated ChatRoomsList to support archived filters
- Added new GraphQL mutation for archiving chat rooms
- Updated RoomsListFragment to support archived status
- Modified useRoomListSubscription to handle archived rooms
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.24

## 0.0.31

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.23

## 0.0.30

### Patch Changes

- Adapt Storybook's withProviders to use only `queueOperationResolver`.
- Updated dependencies
  - @baseapp-frontend/graphql@1.1.13

## 0.0.29

### Patch Changes

- Fixed RoomListSubscription connection and added connection to CreateChatRoom mutation
- Moved useRoomListSubscription hook to ChatRoom on baseapp-frontend-template
- Removed unused fields on RoomsListFragment and RoomListSubscription

## 0.0.28

### Patch Changes

- Move useMessageCountUpdate to be used on chatrooms list instead of being used on the templates
- update useMessageCountUpdate query
- Fix unread count badge alignment

## 0.0.27

### Patch Changes

- Allow users to create new organization profile.

## 0.0.26

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/authentication@4.0.5

## 0.0.25

### Patch Changes

- Use `InitialProfileProviderForTesting`.
- Updated dependencies
  - @baseapp-frontend/authentication@4.0.4

## 0.0.24

### Patch Changes

- Remove `useCurrentProfile` from the package.
- Use mocks from `@baseapp-frontend/test`.

- Updated dependencies
  - @baseapp-frontend/authentication@4.0.3

## 0.0.23

### Patch Changes

- Create a component for listing the members of a profile

## 0.0.22

### Patch Changes

- Fixed overlay not closing issue by forcing hover state to 'false' when exiting the delete dialog

## 0.0.21

### Patch Changes

- Removed CommentOptions from CommentItem component and refactored into ActionsOverlay. Applied ActionsOverlay to CommentItem and ChatRoomItem components.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.22

## 0.0.20

### Patch Changes

- Add Active Tab functionality to the `messages` module.
- Several tweaks on the messages modules in general.
- Adapt `ChatRoomListItem` so it uses a fragment.
- Add `ViewportHeightContainer` component and make sure `MainCointainer` uses variables from the navigation's constants.
- Updated dependencies
  - @baseapp-frontend/authentication@4.0.2
  - @baseapp-frontend/design-system@0.0.21
  - @baseapp-frontend/graphql@1.1.12
  - @baseapp-frontend/utils@3.0.4

## 0.0.19

### Patch Changes

- Add Active Tab functionality to the `messages` module.
- Tweaks on `MessageItem` styles so it have the correct `max-width`.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.20

## 0.0.18

### Patch Changes

- Added the CreateChatRoom components for the messages module
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.19

## 0.0.17

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/design-system@0.0.17

## 0.0.16

### Patch Changes

- Storybook cleanup
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.17

## 0.0.15

### Patch Changes

- Add Storybook for notifications components.

## 0.0.14

### Patch Changes

- Add Message components including `MessageItem`, `MessageRoom`, `MessagesGroup` and `MessageList`.
- Temporarily remove the `overscan` props on Virtuoso lists since that could cause bugs.
- `AccountMenu` only show login/signup buttons when there is no user object instead of looking if the user is valid. That avoid issues when the refresh is is still going to be executed and the ui changing unnecessarily.

- Updated dependencies
  - @baseapp-frontend/graphql@1.1.11
  - @baseapp-frontend/utils@3.0.3
  - @baseapp-frontend/authentication@4.0.1
  - @baseapp-frontend/design-system@0.0.16

## 0.0.13

### Patch Changes

- Exclude cypress and jest folders from the tsconfig.build.json file

## 0.0.12

### Patch Changes

- Add the profile switcher to the AccountPopover component.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.15
  - @baseapp-frontend/graphql@1.1.10

## 0.0.11

### Patch Changes

- Add `fallbacks` and `alias` to the Cypress webpack configuration.

## 0.0.10

### Patch Changes

- Updated Storybook configs
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.14

## 0.0.9

### Patch Changes

- Add Messages module with SendMessage input for messages
- Make the previous comment input a reusable component to be used in comments and messages
- Reorganize modules to break previus social folder into comments, messages and `__shared__`
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.13

## 0.0.8

### Patch Changes

- Add common and reusable dependencies to the `pnpm` catalog.
- Update tsconfig to use `lib.json`.
- Updated dependencies
  - @baseapp-frontend/authentication@4.0.0
  - @baseapp-frontend/utils@3.0.0
  - @baseapp-frontend/design-system@0.0.12
  - @baseapp-frontend/graphql@1.1.9

## 0.0.7

### Patch Changes

- Update profileObjectId to profileId on createCommentMutation

## 0.0.6

### Patch Changes

- Moved setFormRelayErrors from baseapp-frontend/components to baseapp-frontend/utils
- Updated dependencies
  - @baseapp-frontend/utils@2.5.6

## 0.0.5

### Patch Changes

- Add Notifications Component
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.10

## 0.0.4

### Patch Changes

- Import custom tailwind plugins.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.5
  - @baseapp-frontend/graphql@1.1.8

## 0.0.3

### Patch Changes

- Add setup for Cypress component testing.
- Add test cases for the `Comments` component.
- Minor adjustments to several social components, focusing on enhancing accessibility.
- Fix scrollbar glitching on web when loading more comments.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.3
  - @baseapp-frontend/graphql@1.1.7

## 0.0.2

### Patch Changes

- Add `navigation` module.
- Add Storybook for Navigation features.
- Updated dependencies
  - @baseapp-frontend/design-system@0.0.2
  - @baseapp-frontend/utils@2.5.4

## 0.0.1

### Patch Changes

- Create the `components` package.
- Migrate all the Comments features from the template to this package.
- Adapt some Comments features to make it more reusable and customizable.
- Add Storybook for the Comments features.
- Updated dependencies
  - @baseapp-frontend/graphql@1.1.4
  - @baseapp-frontend/utils@2.5.1
  - @baseapp-frontend/design-system@0.0.1
