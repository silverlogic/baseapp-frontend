import { StyleSheet } from 'react-native'

export const styles = StyleSheet.create({
  info: {
    width: '100%',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  centered: {
    textAlign: 'center',
  },
  list: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 8,
    borderRadius: 6,
    width: '100%',
  },
  rowText: {
    flex: 1,
  },
  buttons: {
    width: '100%',
    padding: 16,
    gap: 10,
  },
  fullWidth: {
    width: '100%',
  },
})
