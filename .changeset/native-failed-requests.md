---
'@baseapp-frontend/components': minor
---

Native screens can recover from a failed request:

- `ChatRoomPage` and `ChatRooms` accept an optional `fetchKey`. Relay keeps a failed request for a while, so pass a new key to make a new request, e.g. from a Try again button in the route's error boundary.
- `NotificationBellWithBadge` shows the bell without its count when the count cannot be loaded, and tries again when the app is resumed. Before, the error took down the tab bar and the whole app with it, e.g. when a link was opened offline.
