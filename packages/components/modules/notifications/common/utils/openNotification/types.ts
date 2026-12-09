import type { MinimalProfile } from '@baseapp-frontend/authentication'

/** What `openNotification` needs from the app; injected so it runs on any platform. */
export type OpenNotificationDeps = {
  currentProfileId: string | null
  fetchProfile: (id: string) => Promise<MinimalProfile | null>
  switchProfile: (profile: MinimalProfile) => Promise<void>
  /** Tells the user the push moved them to another profile. */
  notifyProfileSwitched: (profile: MinimalProfile) => void
  markRead: (id: string) => Promise<void>
  navigate: (href: string) => void
}
