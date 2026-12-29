import { FC } from 'react'

import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { useIntl } from 'react-intl'
import { Pressable } from 'react-native'
import { Icon } from 'react-native-paper'

import { MORE_ICON, PROFILE_ACTION_MESSAGES } from '../constants'
import { createStyles } from './styles'
import { MoreButtonProps } from './types'

/**
 * Icon-only "soft inherit" button (44×36). The design-system
 * `Button` always reserves label space, so this is a `Pressable` styled with the same tokens. The
 * glyph is the same paper `dots-vertical` icon `ChatRoomOptions` uses for its menu trigger.
 */
const MoreButton: FC<MoreButtonProps> = ({ onPress, testID }) => {
  const theme = useTheme()
  const styles = createStyles(theme)
  const intl = useIntl()

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={intl.formatMessage(PROFILE_ACTION_MESSAGES.moreOptions)}
      testID={testID}
    >
      <Icon source={MORE_ICON} size={20} color={theme.colors.object.high} />
    </Pressable>
  )
}

export default MoreButton
