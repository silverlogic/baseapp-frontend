import { Theme } from '@baseapp-frontend/design-system/styles/native'

import { StyleSheet } from 'react-native'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    intro: {
      gap: 8,
    },
    centered: {
      textAlign: 'center',
    },
    list: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.surface.disabled,
      paddingTop: 8,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingVertical: 12,
      paddingHorizontal: 8,
    },
    optionLabel: {
      flexShrink: 1,
    },
  })
