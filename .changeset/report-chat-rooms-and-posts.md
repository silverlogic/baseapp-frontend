---
'@baseapp-frontend/components': minor
---

Chat rooms and posts can be reported.

- **Chat rooms (web and native):** the chat room options get a **Report chat** item, in group and
  1:1 chats, that opens the shared report flow for the room. It shows only when the backend grants
  `hasPerm(perm: "report")` on the room (baseapp-backend `report_chatroom`: the user is a
  participant and can see the room). Web: `ChatRoomHeader` takes an optional `roomReportRef`
  (`ChatRoomReportFragment`, spread in `ChatRoomQuery`) and `ChatRoomOptions` takes `roomId`,
  `canReport`, `isReported` and `onReportClosed`. Native: `ChatRoomOptions` takes `handleReport` and
  `isReported`, and `ChatRoomPageComponent` mounts a `ReportDrawer`.
- **Posts (web):** the post header's options button now opens a menu with **Report post**. The
  button is hidden when there is nothing to show, which includes the user's own posts
  (`hasPerm(perm: "report")` is false there). `PostHeader` reads the new `PostHeaderFragment`,
  spread in `ContentPost_post`.
- `ReportButtonWithDialog` takes an optional `isReported`: once the user reported the target
  (`myReport` is set) it shows a disabled **Reported** item instead.

New strings: `messages.chatRoom.options.report`, `contentFeed.postHeader.options.report` and
`reports.reported`, with ES and PT translations. Needs the backend where `ChatRoom` and
`ContentPost` implement `ReportsInterface` and `PermissionsInterface`.
