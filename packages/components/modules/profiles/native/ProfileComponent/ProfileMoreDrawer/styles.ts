import { Theme } from '@baseapp-frontend/design-system/styles/native'

import { StyleSheet } from 'react-native'

export const createStyles = (theme: Theme) =>
  StyleSheet.create({
    list: {
      width: '100%',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 8,
      borderRadius: 6,
      width: '100%',
    },
    rowPressed: {
      opacity: 0.7,
    },
    label: {
      flex: 1,
    },
    dangerLabel: {
      flex: 1,
      color: theme.colors.error.main,
    },
  })
