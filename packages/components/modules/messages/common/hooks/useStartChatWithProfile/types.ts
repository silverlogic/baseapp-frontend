export interface UseStartChatWithProfileOptions {
  /** Called with the room id once the 1:1 room exists — created, or reused when one already does. */
  onRoomReady: (roomId: string) => void
}

export interface UseStartChatWithProfileReturn {
  /** Opens (creating if needed) the 1:1 room between the current profile and `profileId`. */
  startChat: (profileId: string) => void
  isMutationInFlight: boolean
}
