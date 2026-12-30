import { Product } from '../types'

export interface AvailableSubscriptionsProps {
  /** Defined by the host app's routing. Without it the active plan has no link to manage it. */
  manageSubscriptionUrl?: string
}

export interface SubscriptionCardProps {
  sub: Product
  isActive: boolean
  smDown: boolean
  selectedTerm: string
  /** Where the card navigates. Hrefs rather than handlers: both are known at render,
   * so they can be links that prefetch instead of buttons that push. */
  manageHref?: string
  subscribeHref: string
}

export interface SubscriptionCardWrapperProps {
  smDown: boolean
}
