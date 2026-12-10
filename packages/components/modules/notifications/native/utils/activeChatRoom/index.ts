/**
 * Id of the chat room currently on screen, used to suppress foreground pushes for it.
 */
// Deliberate exception to frontend-patterns state-management.md ("no module-level `let`"): that
// rule guards against SSR leaking state between requests, and this native-only leg never runs on a server.
let activeChatRoomId: string | null = null

export const setActiveChatRoomId = (id: string | null): void => {
  activeChatRoomId = id
}

export const getActiveChatRoomId = (): string | null => activeChatRoomId
