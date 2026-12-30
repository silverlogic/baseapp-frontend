---
'@baseapp-frontend/components': major
'@baseapp-frontend/design-system': major
---

**Breaking:** links in the packages now use the paths of the web app. An app that updates without the routes below shows Not Found for them.

Native app (Expo Router), in the folder of the routes that need a login:

- Move the chat room screen from `rooms/[id]` to `messages/[roomId]/index.tsx`, and rename its param to `roomId`. Every chat row, a new chat or group, and the Message button of a profile open `/messages/{roomId}`, with the id URL-encoded.
- Add `messages/_layout.tsx`, a `Stack` with `initialRouteName: 'index'`, so the rooms list stays behind a room. Leaving a group returns to the list with `dismissTo('/messages')`.
- Add `profile/[id]/index.tsx`. Pressing the author of a comment opens `/profile/{id}` when the profile has no path of its own. Before, it did nothing.

Web app (Next.js):

- Add `profile/[id]/settings/edit-profile/page.tsx`. Edit Profile on a profile opens `/profile/{id}/settings/edit-profile` instead of `/user/settings`.
- Add a catch-all route, `[...path]/page.tsx`, that shows the profile a path belongs to. A mention in rendered markdown (`design-system`) links to the profile's own path, `/{urlPath}`, instead of `/profile/{urlPath}`. Without a catch-all route every mention leads to Not Found.

Keep the old paths working with redirects, as people have links to them.

Not breaking: the native `BottomNavigationLayout` hides its tabs on pages that are not one of them, such as a chat room.
