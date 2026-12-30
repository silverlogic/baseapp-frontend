import { FC } from 'react'

import { BellIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { useAppStateSubscription } from '@baseapp-frontend/utils/hooks/useAppStateSubscription'

import { FailedBellProps } from './types'

/** The bell without its count, which could not be loaded. Tries again when the app is resumed. */
const FailedBell: FC<FailedBellProps> = ({ isActive, onRetry }) => {
  useAppStateSubscription(onRetry)

  return <BellIcon width="24" height="24" isActive={isActive} />
}

export default FailedBell
