import { StyleSheet } from 'react-native'

import type { Theme } from '../../../../styles/native'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    divider: {
      width: '100%',
      height: 1,
      backgroundColor: theme.colors.surface.border,
    },
  })
