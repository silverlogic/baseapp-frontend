import { FC } from 'react'

import { useIntl } from 'react-intl'
import { Pressable } from 'react-native'

import { useTheme } from '../../../../providers/native'
import { ChevronIcon } from '../../icons'
import { Text } from '../../typographies'
import { View } from '../../views'
import { styles } from './styles'
import { BottomDrawerHeaderProps } from './types'

/**
 * Header row for a `BottomDrawer` flow: a centred caption with an optional back chevron on the
 * leading edge.
 */
const BottomDrawerHeader: FC<BottomDrawerHeaderProps> = ({ title, onBack, testID }) => {
  const theme = useTheme()
  const intl = useIntl()

  return (
    <View style={styles.container} testID={testID}>
      {onBack && (
        <Pressable
          onPress={onBack}
          style={styles.back}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={intl.formatMessage({
            id: 'designSystem.bottomDrawerHeader.back',
            defaultMessage: 'Back',
          })}
          testID={testID ? `${testID}-back` : undefined}
        >
          <ChevronIcon width={16} height={16} color={theme.colors.object.high} />
        </Pressable>
      )}
      <Text
        variant="caption"
        color="high"
        style={[styles.title, onBack && styles.titleWithBack]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  )
}

export default BottomDrawerHeader
