# @baseapp-frontend/design-system

## 5.1.0

### Minor Changes

- Native design system additions for the public profile screen (BA-3069): `AddIcon` and
  `UnblockIcon` under `components/native/icons`, `BottomDrawerHeader` (centred caption with an
  optional back chevron) under `components/native/drawers`, and `Divider` under
  `components/native/displays`. `BottomDrawer` `snapPoints` now also accepts numbers (points).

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

## 5.0.2

### Patch Changes

- e107fe1: Translate the strings the new `intl-no-hardcoded-text` / `intl-no-text-constants` ast-grep rules
  found: the native AppBar close label and hint, the group chat image upload toasts, the native group
  member count and the leave-group dialog copy returned by `useLeaveGroup`. `LEAVE_GROUP_DIALOG_TEXT_COPY`
  is deprecated in favour of `LEAVE_GROUP_DIALOG_COPY_MESSAGES`; the unused native `CHAT_TAB_LABEL` is removed.
- The native `AppBar` now calls `useIntl`, so, like `PasswordInput` and `ConfirmDialog`, it must render inside an
  `IntlProvider`.

## 5.0.1

### Patch Changes

- 1986d29: Bump `next` from 15.5.28 to 15.5.29 (CVE-2026-119346, CVE-2026-119347, CVE-2026-119348), so
  published installs pick up the patched version.
- Updated dependencies [12067e6]
- Updated dependencies [1986d29]
  - @baseapp-frontend/utils@4.5.1

## 5.0.0

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.5.0

## 4.0.2

### Patch Changes

- f8a2ed0: Add a `scrollable` prop to the native `BottomDrawer` so long content scrolls inside the sheet.

## 4.0.1

### Patch Changes

- 9ae8537: Support React Native in `@baseapp-frontend/i18n`. `IntlProvider` takes a per-locale `additionalMessages` map, and on
  native `useLocale().setLocale` switches the provider's locale in place instead of reloading. `getCurrentLocale`
  falls back to the device locale when there is no `navigator.language`. Every native component in `components`
  (comments, messages, files, notifications, profiles) and `design-system` (feedback screen, password and social
  inputs, photo library hook) now renders its text through react-intl, with en, es and pt catalogs.

## 4.0.0

### Minor Changes

- db2d24d: Translate every web string to English, Spanish and Portuguese through react-intl.
  - `components` and `design-system` web UI render all text via `formatMessage` with ids
    namespaced per module; catalogs ship in `@baseapp-frontend/{components,design-system}/locales`.
    Native code and shared `common/` code used by native are unchanged.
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
  - @baseapp-frontend/utils@4.4.0

## 3.0.1

### Patch Changes

- f9c934f: Bump `lodash` from 4.18.0 to 4.18.1 (CVE-2026-2950), so published installs pick up the patched version.
- 7fef43d: Bump `next` from 15.5.27 to 15.5.28 (GHSA-2464-fhr4-w9xw, CRITICAL) and, in `@baseapp-frontend/utils`,
  `qs` from `^6.15.2` to `^6.16.1` (CVE-2026-110816), so published installs pick up the patched versions.
- Updated dependencies [f9c934f]
- Updated dependencies [7fef43d]
  - @baseapp-frontend/utils@4.3.1

## 3.0.0

### Minor Changes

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

- Updated dependencies [5a244bc]
  - @baseapp-frontend/utils@4.3.0

## 2.1.2

### Patch Changes

- 30e9160: Fix multi-line comments (and any other `Markdown` content) rendering each line with a large blank gap. Pressing Enter in the rich-text editor starts a new paragraph, and react-markdown separates block elements with `"\n"` text nodes; because `white-space: pre-wrap` was set on the `Markdown` root, each of those newlines rendered as an extra blank line, on top of the `0.5em` margin between paragraphs. `pre-wrap` is now scoped to paragraphs, so soft line breaks (Shift+Enter) still wrap while the newlines between blocks collapse, and the margin between consecutive paragraphs is removed to match how the editor displays them.

## 2.1.1

### Patch Changes

- be2d578: Fix the native chat rooms list not resting at the bottom, leaving its last card untappable with 20+ rooms. `InfiniteScrollerView` sized its container with `height: '100%'`, which resolves against the whole parent rather than the space left over — and on the Messages screen the list is the last child of a flex column that also holds the title, search input and tabs, so its scroll viewport ran past the bottom of the screen. iOS caps scrolling at `contentHeight - viewportHeight`, making that overhang unreachable: the list snapped back short of the end and the final cards sat below the device edge. The container now uses `flex: 1` so it takes only the remaining space, which also fixes the same overflow in the add-contact-to-group list (previously papered over with a 40px content padding); `CreateRoomList` and `NotificationsList` pin the height in their own wrappers and are unaffected. The list's own footer spacer supplies the gap below the last card.

## 2.1.0

### Minor Changes

- Native social-input and comments primitives:
  - `SocialTextInput` (native): multiline social composer input with edit/reply banners, tool row, and controller-driven inline field errors — error border while focused plus a warning icon + caption rendered from the form field's error message (via `withNativeController`'s `error`/`helperText`).
  - `ConfirmDialog` (native): confirmation dialog mirroring the web `ConfirmDialog` API (`title`, `content`, `cancelText`, `action` slot) built on react-native-paper's `Portal` + `Dialog`, with a close (X) button in the title row and a built-in outlined Cancel button.
  - New native icons: `EmojiIcon`, `FavoriteIcon`, `FavoriteSelectedIcon`, `PinIcon`, `ReplyIcon`.

## 2.0.1

### Patch Changes

- 5200c84: Fix Dropzone multi-file gallery: clicking the remove (×) icon or the image preview no longer bubbles to the dropzone root and re-opens the file picker; the remove button now has an explicit type="button" so it doesn't submit enclosing forms
- Updated dependencies [087d0b5]
  - @baseapp-frontend/utils@4.2.1

## 2.0.0

### Patch Changes

- c2f042d: Fix React console warnings in web components by filtering non-DOM props through shouldForwardProp, correcting invalid CSS values, adding missing list keys, and fixing FileUploadButton prop forwarding
- Updated dependencies [007b2ae]
  - @baseapp-frontend/utils@4.2.0

## 1.4.0

### Minor Changes

- Add `AutocompleteField`, a design-system autocomplete/combobox input built on MUI `Autocomplete` — RHF integration via `withController`, debounced text input, an `isPending` spinner, and a default `renderInput`. The member-invite search is its first consumer.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.1.0

## 1.3.0

### Minor Changes

- feat: add native navigation icons
  - Add `CommentsIcon`, `ForumIcon`, `AuthenticationIcon`, `FlatPageIcon`, `FeatureRequestsIcon`, `FeedbackIcon`, and `ActivityLogIcon` to the native icon set (ported from the web icons), so the mobile sidebar can mirror the web navigation.

## 1.2.13

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.0.9

## 1.2.12

### Patch Changes

- Fix cross-request data leak by removing the module-level singleton from the UI settings store — the store is now created fresh per `UISettingsProvider` mount.
- Remove the unused `getUISettingsFromStore`, `setUISettingsInStore`, `resetSettingsStore`, and `getSettingsStore` exports — `useUISettings()` and the hook setter are unchanged.
- Updated dependencies
  - @baseapp-frontend/utils@4.0.8

## 1.2.11

### Patch Changes

- Add `@`-mention support to `MarkdownEditorField` via the new `mentions` prop (`MentionsConfig` — active arm with a `MentionsSearchController`, or `{ disabled: true }`).
- `Markdown` component now renders persisted `[@name](mention://id)` links as a `MentionChip`.
- Updated dependencies
  - @baseapp-frontend/utils@4.0.7

## 1.2.10

### Patch Changes

- fix identation for bullet and numbered lists under MarkdownEditorField

## 1.2.9

### Patch Changes

- Creates the `Markdown` component to translate markdown content created by the `MarkdownEditorField`.
- `MarkdownEditorField` has now `maxHeight` and `labelBackgroundColor` props.
- `SocialTextField` now defaults `mode` to `rich-text`.
- Create `LazyLoadImage` component to be used on the `Markdown` component.

## 1.2.8

### Patch Changes

- `SocialTextField` conditionally renders `MarkdownEditorField`or `TextareaField` depending on `mode` prop.
- Create `MarkdownEditorField` as a rich text field option.

## 1.2.7

### Patch Changes

- Make comments more flexible/customizable.

## 1.2.6

### Patch Changes

- Fixed infinite loop issue in `ProfileComponent`, added border prop to `AvatarWithPlaceholder` component

## 1.2.5

### Patch Changes

- `TextareaField` can now be resizable. It also got style tweaks.

## 1.2.4

### Patch Changes

- Add chevron icon customizations

## 1.2.3

### Patch Changes

- Introduces an opt-in alternative navbar layout for `BaseApp`, controlled by the `enableHeader` prop on `NavigationLayout` (defaults to `true`). When `enableHeader` is set to `false`, the top header is hidden on desktop viewports and the profile and notification components are moved into the sidebar. Mobile and tablet viewports continue to show the header regardless of this setting. This is not a breaking change—existing behavior is preserved by default.

## 1.2.2

### Patch Changes

- Export LoadingScreen types
- Export FabButton types

## 1.2.1

### Patch Changes

- Add RN NewGroupIcon

## 1.2.0

### Patch Changes

- Added Group Chat creation and Groups Tab

## 1.1.9

### Patch Changes

- Add Circled Avatar for RN

## 1.1.8

### Minor Changes

- Added roomslist components and illustrations

## 1.1.7

### Patch Changes

- asd
- Update `react`, `react-dom` and `next` versions due to `CVE-2025-55183` and `CVE-2025-55184`.
  - @baseapp-frontend/utils@4.0.6

## 1.1.6

### Patch Changes

- Improved handle formatting with consistent @ display, updated avatar visuals, and added shared utilities for broader use

## 1.1.5

### Patch Changes

- Update `react`, `react-dom` and `next` versions due to `CVE-2025-55182` and `CVE-2025-66478`.
- Updated dependencies
  - @baseapp-frontend/utils@4.0.5

## 1.1.4

### Patch Changes

- Added new icon ProfileNoCircleIcon

## 1.1.3

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.0.4

## 1.1.2

### Patch Changes

- Enhanced UI settings store to automatically load settings from client-side cookies when no initial settings are provided
- Updated dependencies
  - @baseapp-frontend/utils@4.0.3

## 1.1.1

### Patch Changes

- moved dependencies from package.json to pnpm-workspace.yaml catalog
- Updated dependencies
  - @baseapp-frontend/utils@4.0.2

## 1.1.0

### Minor Changes

- Switch to just-in-time compilation strategy using package exports.
- Remove legacy build/watch scripts.
- Update documentation.

## 1.0.22

### Patch Changes

- Updating minor version of MUI packages, adjust typing of SelectChangeEvents to stay compatible

## 1.0.21

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@4.0.1

## 1.0.20

### Patch Changes

- Fix component tests after dependencies update.

## 1.0.19

### Patch Changes

- Content Feed Posts list with images and reactions

## 1.0.18

### Patch Changes

- Moved `useUISettings` hook from the template to this package
- Fixed/ignored some typing issues
- Updated several dependencies, including `react`, and `zustand`to the latest versions
- Updated dependencies
  - @baseapp-frontend/utils@4.0.0

## 1.0.17

### Patch Changes

- Add dropzone customization props

## 1.0.16

### Patch Changes

- Added report option for profiles

## 1.0.15

### Patch Changes

- Content Feed creation page and Dropzone Improvements

## 1.0.14

### Patch Changes

- Unify test and storybook providers
- Updated dependencies
  - @baseapp-frontend/utils@3.1.6

## 1.0.13

### Patch Changes

- Added `useLogoOverride` for native

## 1.0.12

### Patch Changes

- Add custom Tabs Components to design system

## 1.0.11

### Patch Changes

- Create `ScrollView` component with support for `KeyboardAvoidingView` functionality
- Modified native `TextInput` to adjust the error message view so it doesn't overflow offscreen
- Added `AlertTriangleIcon` to native components
- Fixed text color for `Button` `outlined` variant

## 1.0.10

### Patch Changes

- Add infinit scroller custom component based on @shopify/flash-list 1.7.6

## 1.0.9

### Patch Changes

- Add Badge and AvatarWithPlaceholder components for native

## 1.0.8

### Patch Changes

- Added BiometricsIcon, DevicesIcon, EmailIcon, KeyIcon and LockIcon to Native icons

## 1.0.7

### Patch Changes

- Moved PhoneNumberInput and UsernameIcon from `baseapp-frontend-template`

## 1.0.6

### Patch Changes

- Redesing the `Appbar` native component to make it more reusable.
- Create several native icons.
- Add the `ClickableAvatar` native component.
- The param `dismissKeyboard` defaults to `false` on the native View component.
- Add the `AppbarNavigationLayout` native layout.
- The `BottomNavigationLayout` native layout can now exclude the header for the selected routes.

## 1.0.5

### Patch Changes

- Add Avatar Button
- Make confirm Dialog more customizable
- Add new icons

## 1.0.4

### Patch Changes

- Implement a snackbar component with a 'progress bar' indicating the remaining time before it automatically disappears
- Updated dependencies
  - @baseapp-frontend/utils@3.1.5

## 1.0.3

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.1.4

## 1.0.2

### Patch Changes

- Fix release with catalogs.

## 1.0.1

### Patch Changes

- Fix `changeset` auto release.

## 1.0.0

### Major Changes

- Rearrange the code inside `components`, `hooks`, `layouts`, `providers`, `styles` and `utils` into folders, `common` for multi-platform code, `native` for native code and `web` for web code.
- Transpile and bundle the package code using `tsup` and `tsc`.
- Migrate native `design-sytem` components from the template into this package.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.1.3

## 0.0.34

### Patch Changes

- Add documentation and fix stories for ImageWithFallback and Searchbar components

## 0.0.33

### Patch Changes

- create dropzone storybook

## 0.0.32

### Patch Changes

- Added new icons: Copy and Download.

## 0.0.31

### Patch Changes

- Update mock files.
- Updated dependencies
  - @baseapp-frontend/utils@3.1.2

## 0.0.30

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.1.1

## 0.0.29

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.1.0

## 0.0.28

### Patch Changes

- MDX documentation files added for several components

## 0.0.27

### Patch Changes

- Moved BlockIcon, UnblockIcon, ThreeDotsIcon and ImageWithFallback from baseapp-frontend-template

## 0.0.26

### Patch Changes

- Add `CircledAvatar` and `FileUploadButton` components.

## 0.0.25

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.0.5

## 0.0.24

### Patch Changes

- Added Unarchive icon

## 0.0.23

### Patch Changes

- Add `InputProps` prop and a default `aria-label` to the input.

## 0.0.22

### Patch Changes

- Added Archive and Unread icons

## 0.0.21

### Patch Changes

- Change `SearchBar` to use `withController`.
- Add `illustrations` icons.
- Remove `NoMessagesIcon` icon.
- Updated dependencies
  - @baseapp-frontend/utils@3.0.4

## 0.0.20

### Patch Changes

- Create `Searchbar` component.
- Add `NoMessagesIcon` icon.
- Export `PureTextFieldProps` type.

## 0.0.19

### Patch Changes

- Added the Searchbar component

## 0.0.18

### Patch Changes

- Impose file size limits on Dropzones

## 0.0.17

### Patch Changes

- Storybook cleanup

## 0.0.16

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@3.0.3

## 0.0.15

### Patch Changes

- Add the AddIcon to the icons library

## 0.0.14

### Patch Changes

- Updated AvatarWithPlacehoder

## 0.0.13

### Patch Changes

- Change CommentTextField name to SocialTextField

## 0.0.12

### Patch Changes

- Use `AppRouterCacheProvider` from `@mui/material-nextjs` for emotion cache provider. Remove `NextAppDirEmotionCacheProvider` previous solution.
- Add common and reusable dependencies to the `pnpm` catalog.
- Update tsconfig to use `lib.json`.

- Updated dependencies
  - @baseapp-frontend/utils@3.0.0

## 0.0.11

### Patch Changes

- Added prop to hide/show border on TextareaField component

## 0.0.10

### Patch Changes

- Add NotificationBellIcon

## 0.0.9

### Patch Changes

- Improvements for the `Dropzone` component, such as fixing some styles and making it more reusable by adding dropzone props.

## 0.0.8

### Patch Changes

- Changed useLogoOverrides to use localStorage instead of cookies, moved project logo to design-system

## 0.0.7

### Patch Changes

- Modified typography font size and font height to match BA design system
- Added responsive font sizes for h6 in both MUI and Tailwind
- Moved `responsiveTypography` utility from `tailwind.config.js` to `/styles/tailwind/plugins`
- Added `OutlinedEditIcon` and `ShareIcon` components

## 0.0.6

### Patch Changes

- Added useLogoOverrides hook and Dropzone component to Design System
  Added getImageString to Utils pkg
- Updated dependencies
  - @baseapp-frontend/utils@2.5.5

## 0.0.5

### Patch Changes

- Export custom tailwind plugins to be reused.

## 0.0.4

### Patch Changes

- Minor adjustment to `CommentTextField`, focusing on enhancing accessibility.

## 0.0.3

### Patch Changes

- Add Storybook
- Create stories for `Iconography`, `Avatars`, `Buttons`, `Dialogs`, `Displays`, `Drawers`, `Popover`, `Form`, `Typography`, `Logo` and `Scrollbar`

## 0.0.2

### Patch Changes

- Move `Logo`, `Popover`, `avatars`, `icons` and `animate`, `usePopover` and `useResponsive` from template to package
- Updated dependencies
  - @baseapp-frontend/utils@2.5.4

## 0.0.1

### Patch Changes

- Change the package name to `@baseapp-frontend/design-system`.
- Move several ui components from the template to the package.
- Refactor ThemeProvider so it can be used on the template.
- Move several theme tokens, configurations, components overrides from the template to the package.
- Updated dependencies
  - @baseapp-frontend/utils@2.5.1

## 2.0.1

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@2.5.0

## 2.0.0

### Major Changes

- Update several dependencies.
- Add `SnackbarProvider` component. It provides a new toast bar system based on `material-ui` only.
- Removed deprecated `CheckboxField`, `PasswordField` and `TextField` components.
- Move `react`, `react-dom` and `@baseapp-frontend/utils` to `peerDependencies` for better compatibility between the packages and the consumer app.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/utils@2.4.0

## 1.5.1

### Patch Changes

- Ignore TS errors, probably caused by the `compilerOptions` update made by the `tsconfig v1.1.5` update.

## 1.5.0

### Minor Changes

- Update `@mui/material` and `@mui/icons-material` versions.

## 1.4.1

### Patch Changes

- Add `@types/react` and `@types/react-dom`.

- Updated dependencies
  - @baseapp-frontend/core@2.7.4

## 1.4.0

### Minor Changes

- Changes `ButtonWithLoading` props in order to remove `form`.
- Adds a generic type to `CheckboxField`.
- Creates `ThemeProvider` component.

### Patch Changes

- Updated dependencies
  - @baseapp-frontend/core@2.7.0

## 1.3.3

### Patch Changes

- 220d806: Add Element as label type for CheckboxProps

## 1.3.2

### Patch Changes

- 7ce48f9: Removing Module augmentation from MUI5

## 1.3.1

### Minor Changes

- Fixing CheckboxField error handling

## 1.3.0

### Minor Changes

- Adapted components to use react-hook-form

## 1.2.1

### Patch Changes

- Removed services as a default palette
- Fix issue on ImageUploader types

## 1.2.0

### Minor Changes

- Added CheckboxField

## 1.1.0

### Minor Changes

- Added TextField
- Added support to Formik (These will be changed in the future, just added to the sake of keep current baseapp-nextjs-mui-template working)

## 1.0.1

### Patch Changes

- Updated package.json configs.

## 1.0.0

### Major Changes

- Created design-system-mui package
- Created following components:
  - ButtonWithLoading
  - ImageUploader (component used in WTF project)
  - PasswordField
