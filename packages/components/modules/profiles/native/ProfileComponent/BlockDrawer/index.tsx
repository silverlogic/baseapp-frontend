import { FC } from 'react'

import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { AvatarWithPlaceholder } from '@baseapp-frontend/design-system/components/native/avatars'
import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import {
  BottomDrawer,
  BottomDrawerHeader,
} from '@baseapp-frontend/design-system/components/native/drawers'
import {
  BellIcon,
  BlockIcon,
  UnblockIcon,
} from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage, useIntl } from 'react-intl'

import { useBlockToggleMutation } from '../../../common'
import { BLOCK_DRAWER_MESSAGES, PROFILE_TEST_IDS } from '../constants'
import { styles } from './styles'
import { BlockDrawerProps } from './types'

const SNAP_POINTS = ['62%']

/** Block confirmation sheet: avatar, "Block {name}?", three bullet rows, Block and "Block and report". */
const BlockDrawer: FC<BlockDrawerProps> = ({
  bottomDrawerRef,
  targetId,
  targetName,
  targetImage,
  onBlocked,
}) => {
  const theme = useTheme()
  const intl = useIntl()
  const { currentProfile } = useCurrentProfile()
  const [commit, isMutationInFlight] = useBlockToggleMutation({ targetName })

  const handleBlock = (report: boolean) => {
    if (isMutationInFlight || !currentProfile?.id) return

    commit({
      variables: {
        input: {
          targetObjectId: targetId,
          actorObjectId: currentProfile.id,
        },
      },
      onCompleted: (response, errors) => {
        if (errors || !response?.blockToggle?.target?.isBlockedByMe) return
        bottomDrawerRef.current?.dismiss()
        onBlocked({ report })
      },
    })
  }

  const bullets = [
    { icon: BlockIcon, message: BLOCK_DRAWER_MESSAGES.cannotContact },
    { icon: BellIcon, message: BLOCK_DRAWER_MESSAGES.notNotified },
    { icon: UnblockIcon, message: BLOCK_DRAWER_MESSAGES.canUnblock },
  ]

  return (
    <BottomDrawer
      bottomDrawerRef={bottomDrawerRef}
      handleSheetChanges={() => {}}
      snapPoints={SNAP_POINTS}
      enableDynamicSizing={false}
    >
      <View testID={PROFILE_TEST_IDS.blockDrawer}>
        <BottomDrawerHeader
          title={intl.formatMessage(BLOCK_DRAWER_MESSAGES.header)}
          onBack={() => bottomDrawerRef.current?.dismiss()}
        />
        <View style={styles.info}>
          <AvatarWithPlaceholder size={54} imgSource={targetImage} />
          <Text variant="h6" color="high" style={styles.centered} numberOfLines={1}>
            <FormattedMessage
              {...BLOCK_DRAWER_MESSAGES.title}
              values={{ name: targetName ?? '' }}
            />
          </Text>
          <Text variant="caption" color="high" style={styles.centered}>
            <FormattedMessage {...BLOCK_DRAWER_MESSAGES.description} />
          </Text>
        </View>
        <View style={styles.list}>
          {bullets.map(({ icon: Icon, message }) => (
            <View key={message.id} style={styles.row}>
              <Icon width={20} height={20} color={theme.colors.object.high} />
              <Text variant="caption" color="high" style={styles.rowText}>
                <FormattedMessage {...message} />
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.buttons}>
          <Button
            size="small"
            mode="contained"
            color="error"
            disabled={isMutationInFlight}
            onPress={() => handleBlock(false)}
            style={styles.fullWidth}
            testID={PROFILE_TEST_IDS.blockConfirm}
          >
            <FormattedMessage {...BLOCK_DRAWER_MESSAGES.block} />
          </Button>
          <Button
            size="small"
            mode="text"
            color="inherit"
            disabled={isMutationInFlight}
            onPress={() => handleBlock(true)}
            style={styles.fullWidth}
            testID={PROFILE_TEST_IDS.blockAndReport}
          >
            <FormattedMessage {...BLOCK_DRAWER_MESSAGES.blockAndReport} />
          </Button>
        </View>
      </View>
    </BottomDrawer>
  )
}

export default BlockDrawer
