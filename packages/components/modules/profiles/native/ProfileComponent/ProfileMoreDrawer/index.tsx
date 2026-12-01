import { FC, ReactNode } from 'react'

import { Divider } from '@baseapp-frontend/design-system/components/native/displays'
import { BottomDrawer } from '@baseapp-frontend/design-system/components/native/drawers'
import {
  BlockIcon,
  FlagIcon,
  ShareIcon,
  UnblockIcon,
} from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage } from 'react-intl'
import { Pressable } from 'react-native'

import { PROFILE_ACTION_MESSAGES, PROFILE_TEST_IDS } from '../constants'
import { createStyles } from './styles'
import { ProfileMoreDrawerProps } from './types'

/** Points, not a percentage: handle + two lists of 38-pt rows + divider must fit on short windows too. */
const SNAP_POINTS = [280]

/** The "More" sheet of another user's profile: Share profile · Block / Unblock profile · Report profile. */
const ProfileMoreDrawer: FC<ProfileMoreDrawerProps> = ({
  bottomDrawerRef,
  isBlockedByMe,
  onShare,
  onBlock,
  onUnblock,
  onReport,
}) => {
  const theme = useTheme()
  const styles = createStyles(theme)

  const renderRow = (onPress: () => void, icon: ReactNode, label: ReactNode, testID: string) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      testID={testID}
    >
      {icon}
      {label}
    </Pressable>
  )

  return (
    <BottomDrawer
      bottomDrawerRef={bottomDrawerRef}
      handleSheetChanges={() => {}}
      snapPoints={SNAP_POINTS}
      enableDynamicSizing={false}
    >
      <View style={styles.list}>
        {renderRow(
          onShare,
          <ShareIcon width={20} height={20} color={theme.colors.object.high} />,
          <Text variant="body2" color="high" style={styles.label} numberOfLines={1}>
            <FormattedMessage {...PROFILE_ACTION_MESSAGES.shareProfile} />
          </Text>,
          PROFILE_TEST_IDS.menuShare,
        )}
      </View>
      <Divider />
      <View style={styles.list}>
        {isBlockedByMe
          ? renderRow(
              onUnblock,
              <UnblockIcon width={20} height={20} color={theme.colors.error.main} />,
              <Text variant="body2" style={styles.dangerLabel} numberOfLines={1}>
                <FormattedMessage {...PROFILE_ACTION_MESSAGES.unblockProfile} />
              </Text>,
              PROFILE_TEST_IDS.menuUnblock,
            )
          : renderRow(
              onBlock,
              <BlockIcon width={20} height={20} color={theme.colors.error.main} />,
              <Text variant="body2" style={styles.dangerLabel} numberOfLines={1}>
                <FormattedMessage {...PROFILE_ACTION_MESSAGES.blockProfile} />
              </Text>,
              PROFILE_TEST_IDS.menuBlock,
            )}
        {renderRow(
          onReport,
          <FlagIcon width={20} height={20} color={theme.colors.error.main} />,
          <Text variant="body2" style={styles.dangerLabel} numberOfLines={1}>
            <FormattedMessage {...PROFILE_ACTION_MESSAGES.reportProfile} />
          </Text>,
          PROFILE_TEST_IDS.menuReport,
        )}
      </View>
    </BottomDrawer>
  )
}

export default ProfileMoreDrawer
