'use client'

import { FC, useState } from 'react'

import { MoreVert as MoreVertIcon } from '@mui/icons-material'
import { Avatar, IconButton, Menu, Stack, Typography } from '@mui/material'
import { FormattedMessage, useIntl } from 'react-intl'
import { useFragment } from 'react-relay'

import { PostHeaderFragment$key } from '../../../../__generated__/PostHeaderFragment.graphql'
import { ProfileItemFragment$key } from '../../../../__generated__/ProfileItemFragment.graphql'
import { ProfileItemFragment } from '../../../profiles/common'
import { ReportButtonWithDialog } from '../../../reports/web'
import { PostHeaderFragment } from '../../common'
import { PostHeaderProps } from './types'

const PostHeader: FC<PostHeaderProps> = ({ post }) => {
  const intl = useIntl()
  const profile = useFragment<ProfileItemFragment$key>(ProfileItemFragment, post?.profile)
  const header = useFragment<PostHeaderFragment$key>(PostHeaderFragment, post)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)

  if (!profile) return null

  const { image, name, urlPath } = profile
  // Reporting is the only option for now, and it's not offered on the user's own posts
  // (`canReport` is false there), so the button is hidden when there's nothing to show.
  const hasOptions = !!header?.canReport
  const closeMenu = () => setMenuAnchor(null)

  return (
    <Stack p={1.5} gap={1} direction="row" justifyContent="space-between">
      <Stack direction="row" gap={1}>
        <Avatar sizes="small" sx={{ p: 0 }} src={image ?? undefined} />
        <Stack>
          <Typography variant="subtitle2">{name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {urlPath?.path && <>@{urlPath.path.replace('/', '')}</>}
          </Typography>
        </Stack>
      </Stack>
      {hasOptions && (
        <>
          <IconButton
            aria-label={intl.formatMessage({
              id: 'contentFeed.postHeader.options.ariaLabel',
              defaultMessage: 'Post Options',
            })}
            aria-haspopup="menu"
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            sx={{ transform: `translateX(16px)` }}
          >
            <MoreVertIcon />
          </IconButton>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
            <ReportButtonWithDialog
              targetId={header?.id}
              isReported={!!header?.myReport}
              handleClose={closeMenu}
              label={
                <FormattedMessage
                  id="contentFeed.postHeader.options.report"
                  defaultMessage="Report post"
                />
              }
            />
          </Menu>
        </>
      )}
    </Stack>
  )
}

export default PostHeader
