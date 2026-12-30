export interface ChatRoomsProps {
  /** A new one makes a new request, e.g. to try again after a failed one, which Relay keeps for a while. */
  fetchKey?: string | number
}
