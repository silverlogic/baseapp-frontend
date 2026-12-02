---
'@baseapp-frontend/components': minor
'@baseapp-frontend/graphql': minor
---

Support for mobile push notification taps. `@baseapp-frontend/components` adds `resolveNotificationHref` (maps a notification or push URL to an in-app path, never leaving the app), the `PushTargetProfileQuery` (tells whether the viewer may act as a push target profile) and exports `NotificationsMarkAsReadMutationQuery`; notification list items now navigate through the resolver and the notification settings query exposes a Chats push preference. `@baseapp-frontend/graphql` adds `reconnectWebSocket` to re-establish the subscription socket.
