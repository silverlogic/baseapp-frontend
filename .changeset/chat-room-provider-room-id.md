---
'@baseapp-frontend/components': minor
---

`ChatRoomProvider` and `withChatRoomProvider` accept two optional props, `roomId` and `onRoomChange`, so an app can keep the open room in its URL. The provider selects the room from `roomId`, follows it when it changes (which also returns the left panel to the rooms list), and calls `onRoomChange` with the new id, or `undefined`, when `setChatRoom` or `resetChatRoom` changes the room. Without the props nothing changes.
