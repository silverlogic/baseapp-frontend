import { FC, useRef, useState } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import {
  EditIcon,
  ShareIcon,
  UnblockIcon,
} from '@baseapp-frontend/design-system/components/native/icons'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useNotification } from '@baseapp-frontend/utils'

import { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useRouter } from 'expo-router'
import { FormattedMessage, useIntl } from 'react-intl'

import { ReportDrawer } from '../../../../reports/native'
import BlockDrawer from '../BlockDrawer'
import FollowToggleButton from '../FollowToggleButton'
import MessageButton from '../MessageButton'
import MoreButton from '../MoreButton'
import ProfileMoreDrawer from '../ProfileMoreDrawer'
import UnblockDialog from '../UnblockDialog'
import { PROFILE_ACTION_MESSAGES, PROFILE_TEST_IDS } from '../constants'
import { shareProfile } from '../utils'
import { styles } from './styles'
import { ProfileActionsProps } from './types'

/**
 * The action row under the bio. Own profile: Edit profile + Share profile.
 * Another user: Follow / Following + Message + More, or Unblock + More when blocked.
 * Owns the More and Block sheets, the Unblock dialog, and the shared report drawer.
 */
const ProfileActions: FC<ProfileActionsProps> = ({
  profileId,
  name,
  image,
  path,
  isOwnProfile,
  isFollowedByMe,
  isBlockedByMe,
}) => {
  const router = useRouter()
  const intl = useIntl()
  const { sendToast } = useNotification()
  const moreDrawerRef = useRef<BottomSheetModal | undefined>(undefined)
  const blockDrawerRef = useRef<BottomSheetModal | undefined>(undefined)
  const [isUnblockDialogOpen, setIsUnblockDialogOpen] = useState(false)
  const [isReporting, setIsReporting] = useState(false)

  const handleShare = () => {
    moreDrawerRef.current?.dismiss()
    shareProfile(path || `/profile/${profileId}`).catch(() => {
      sendToast(intl.formatMessage(PROFILE_ACTION_MESSAGES.shareError), { type: 'error' })
    })
  }

  const handleOpenBlock = () => {
    moreDrawerRef.current?.dismiss()
    blockDrawerRef.current?.present()
  }

  const handleOpenUnblock = () => {
    moreDrawerRef.current?.dismiss()
    setIsUnblockDialogOpen(true)
  }

  const handleOpenReport = () => {
    moreDrawerRef.current?.dismiss()
    setIsReporting(true)
  }

  if (isOwnProfile) {
    return (
      <View style={styles.row} testID={PROFILE_TEST_IDS.actions}>
        <Button
          size="medium"
          mode="soft"
          color="inherit"
          icon={EditIcon}
          style={styles.grow}
          contentStyle={styles.buttonContent}
          onPress={() =>
            router.push(`/profile/${encodeURIComponent(profileId)}/settings/edit-profile`)
          }
          testID={PROFILE_TEST_IDS.editButton}
        >
          <FormattedMessage {...PROFILE_ACTION_MESSAGES.editProfile} />
        </Button>
        <Button
          size="medium"
          mode="soft"
          color="inherit"
          icon={ShareIcon}
          style={styles.grow}
          contentStyle={styles.buttonContent}
          onPress={handleShare}
          testID={PROFILE_TEST_IDS.shareButton}
        >
          <FormattedMessage {...PROFILE_ACTION_MESSAGES.shareProfile} />
        </Button>
      </View>
    )
  }

  return (
    <>
      <View style={styles.row} testID={PROFILE_TEST_IDS.actions}>
        {isBlockedByMe ? (
          <Button
            size="medium"
            mode="contained"
            color="primary"
            icon={UnblockIcon}
            style={styles.grow}
            onPress={() => setIsUnblockDialogOpen(true)}
            testID={PROFILE_TEST_IDS.unblockButton}
          >
            <FormattedMessage {...PROFILE_ACTION_MESSAGES.unblock} />
          </Button>
        ) : (
          <>
            <FollowToggleButton targetId={profileId} isFollowedByMe={isFollowedByMe} />
            <MessageButton targetId={profileId} />
          </>
        )}
        <MoreButton
          onPress={() => moreDrawerRef.current?.present()}
          testID={PROFILE_TEST_IDS.moreButton}
        />
      </View>
      <ProfileMoreDrawer
        bottomDrawerRef={moreDrawerRef}
        isBlockedByMe={isBlockedByMe}
        onShare={handleShare}
        onBlock={handleOpenBlock}
        onUnblock={handleOpenUnblock}
        onReport={handleOpenReport}
      />
      <BlockDrawer
        bottomDrawerRef={blockDrawerRef}
        targetId={profileId}
        targetName={name}
        targetImage={image}
        onBlocked={({ report }) => {
          if (report) setIsReporting(true)
        }}
      />
      <UnblockDialog
        visible={isUnblockDialogOpen}
        onClose={() => setIsUnblockDialogOpen(false)}
        targetId={profileId}
        targetName={name}
      />
      {/* Shared with comments; kept mounted, its content mounts only while reporting. */}
      <ReportDrawer
        targetId={profileId}
        visible={isReporting}
        onClose={() => setIsReporting(false)}
      />
    </>
  )
}

export default ProfileActions
