# Module: `notifications`

This module is divided into three primary folders:

- **`common/`**: Contains platform-independent logic (utilities, hooks, or components that work in both web and native).
  - Can import from within or other `common/` folders.
  - Must not import from `web/` or `native/`.
- **`web/`**: Contains web-specific components and logic (e.g., React DOM, browser APIs, Material UI and others).
  - Can import from within or `common/`.
  - Must not import from `native/`.
- **`native/`**: Contains native-specific components and logic (e.g., React Native, Expo, React Native Paper and others)
  - Can import from within or `common/`.
  - Must not import from `web/`.

This structure ensures platform-specific code remains isolated, while shared code lives in one place.

## Push notifications (native)

`native/push/` holds the native push client's components and hooks, exported from `@baseapp-frontend/components/notifications/native`; its expo-bound helpers live in `native/utils/` and `native/constants.ts`, and the platform-free logic (`shouldShowPrePrompt`, `getChannelIdForVerb`, `openNotification`, `PushDevicesApi`, `DEFAULT_PRE_PROMPT_CADENCE`) in `common/`. Device tokens are native (APNs, FCM) and registered with the backend's `v1/push-notifications/devices` endpoints; there is no Expo Push Service.

Mount `PushNotificationsManager` once in the app's root layout, inside `RelayProvider`, `CurrentProfileProvider`, `NotificationProvider` and `ReactQueryProvider`, before the root navigator so cold-start taps are caught on the auth screens too. It registers the device token for the logged-in user, keeps the icon badge equal to the unread count, creates the Android channels, offers the permission pre-prompt and opens tapped pushes (switching to the push's profile when the viewer may use it, marking the notification read and falling back to `/notifications`).

The app still owns:

- calling `unregisterCurrentDevice()` before logging out (the manager also runs it on `LOGOUT_EVENT`);
- calling `setActiveChatRoomId(id)` while a chat room is focused, so pushes for that room are not shown in the foreground;
- rendering `PushDeniedHint` in its notification settings;
- a `/rooms/<id>` route for chat pushes (the backend's default `BASEAPP_CHATS_ROOM_URL_TEMPLATE` is `{front_url}/rooms/{room_id}`), and the `expo-notifications` config plugin.

Optional `PushNotificationsManager` props, with their defaults:

| Prop                                          | Default                                                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `canOfferPrePrompt(user)`                     | always `true`                                                                                                    |
| `prePromptCadence`                            | `DEFAULT_PRE_PROMPT_CADENCE` from `notifications/common` (re-offer after 7 days, at most 3 dismissals)           |
| `androidChannels`                             | `ANDROID_CHANNELS` (`chats` HIGH, `social`, `default`; keep in sync with the backend's `get_android_channel_id`) |
| `formatProfileSwitchedMessage(profile, intl)` | "Switched to {name}"                                                                                             |

The platform-free payload helpers (`parsePushExtra`, `shouldPresentForeground`, `planNotificationOpen`) live in `common/utils/pushPayload`.

`native/utils/activeChatRoom` and `native/utils/pendingOpen` keep module-level state on purpose. `frontend-patterns`' state-management rule bans module-level `let` because it leaks between SSR requests; the native leg never renders on a server, and both values must be reachable from outside React (`setActiveChatRoomId` is called by app screens, a parked tap outlives the manager's render).
