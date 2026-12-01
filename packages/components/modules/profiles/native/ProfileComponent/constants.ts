import { defineMessages } from 'react-intl'

export const PROFILE_ACTION_MESSAGES = defineMessages({
  follow: {
    id: 'profiles.followToggle.follow',
    defaultMessage: 'Follow',
  },
  following: {
    id: 'profiles.profile.following',
    defaultMessage: 'Following',
  },
  message: {
    id: 'profiles.profile.message',
    defaultMessage: 'Message',
  },
  moreOptions: {
    id: 'profiles.profile.moreOptions',
    defaultMessage: 'More options',
  },
  editProfile: {
    id: 'profiles.profile.editProfile',
    defaultMessage: 'Edit Profile',
  },
  shareProfile: {
    id: 'profiles.profile.shareProfile',
    defaultMessage: 'Share profile',
  },
  blockProfile: {
    id: 'profiles.blockDialog.blockProfile',
    defaultMessage: 'Block profile',
  },
  unblockProfile: {
    id: 'profiles.blockDialog.unblockProfile',
    defaultMessage: 'Unblock profile',
  },
  reportProfile: {
    id: 'profiles.report.menuItem',
    defaultMessage: 'Report profile',
  },
  unblock: {
    id: 'profiles.blockDialog.unblock.action',
    defaultMessage: 'Unblock',
  },
  shareError: {
    id: 'profiles.profile.shareError',
    defaultMessage: 'Could not open the share sheet. Please try again.',
  },
})

export const BLOCK_DRAWER_MESSAGES = defineMessages({
  header: {
    id: 'profiles.blockDrawer.header',
    defaultMessage: 'Block',
  },
  title: {
    id: 'profiles.blockDialog.block.title',
    defaultMessage: 'Block {name}?',
  },
  description: {
    id: 'profiles.blockDrawer.description',
    defaultMessage: 'This will also block any other accounts they may have or create in the future.',
  },
  cannotContact: {
    id: 'profiles.blockDrawer.cannotContact',
    defaultMessage: 'They won’t be able to send you messages or find your profile and content.',
  },
  notNotified: {
    id: 'profiles.blockDrawer.notNotified',
    defaultMessage: 'They won’t be notified that you blocked them.',
  },
  canUnblock: {
    id: 'profiles.blockDrawer.canUnblock',
    defaultMessage: 'You can unblock them anytime.',
  },
  block: {
    id: 'profiles.blockDialog.block.action',
    defaultMessage: 'Block',
  },
  blockAndReport: {
    id: 'profiles.blockDrawer.blockAndReport',
    defaultMessage: 'Block and report',
  },
})

export const UNBLOCK_DIALOG_MESSAGES = defineMessages({
  title: {
    id: 'profiles.blockDialog.unblock.title',
    defaultMessage: 'Unblock {name}?',
  },
  content: {
    id: 'profiles.blockDialog.unblock.content',
    defaultMessage:
      "This person will be able to send you messages, find your profile or content. They will see your comments and reactions, and will be able to mention or follow your profile. We won't notify them that they have been unblocked.",
  },
  action: {
    id: 'profiles.blockDialog.unblock.action',
    defaultMessage: 'Unblock',
  },
})

/** react-native-paper icon name of the More trigger, shared with `messages/native` `ChatRoomOptions`. */
export const MORE_ICON = 'dots-vertical'

export const PROFILE_TEST_IDS = {
  screen: 'profile-screen',
  actions: 'profile-actions',
  followButton: 'profile-follow-button',
  messageButton: 'profile-message-button',
  moreButton: 'profile-more-button',
  unblockButton: 'profile-unblock-button',
  editButton: 'profile-edit-button',
  shareButton: 'profile-share-button',
  menuShare: 'profile-menu-share',
  menuBlock: 'profile-menu-block',
  menuUnblock: 'profile-menu-unblock',
  menuReport: 'profile-menu-report',
  blockDrawer: 'profile-block-drawer',
  blockConfirm: 'profile-block-confirm',
  blockAndReport: 'profile-block-and-report',
  unblockConfirm: 'profile-unblock-confirm',
  reportDrawer: 'profile-report-drawer',
  reportReasonPrefix: 'profile-report-reason-',
  reportText: 'profile-report-text',
  reportSubmit: 'profile-report-submit',
  reportClose: 'profile-report-close',
} as const
