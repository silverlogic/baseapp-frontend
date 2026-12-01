import { StyleSheet } from 'react-native'

/** Shared by the drawer and its step components. */
export const styles = StyleSheet.create({
  content: {
    width: '100%',
    paddingBottom: 16,
  },
  loading: {
    width: '100%',
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  notice: {
    width: 300,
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
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 6,
    width: '100%',
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowLabel: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    padding: 8,
    width: '100%',
  },
  inputWrapper: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  input: {
    minHeight: 98,
  },
  buttons: {
    width: '100%',
    padding: 16,
  },
  fullWidth: {
    width: '100%',
  },
  confirmationIcon: {
    paddingTop: 12,
  },
})
