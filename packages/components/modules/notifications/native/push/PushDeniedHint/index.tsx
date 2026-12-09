import { FC, useCallback, useEffect, useState } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { getPermissionsAsync } from 'expo-notifications'
import { FormattedMessage } from 'react-intl'
import { AppState, Linking } from 'react-native'

import { createStyles } from './styles'

/** Shown while the OS push permission is denied, with a link to the app's settings. */
const PushDeniedHint: FC = () => {
  const [isDenied, setIsDenied] = useState(false)
  const styles = createStyles()

  const checkStatus = useCallback(async () => {
    try {
      const { status } = await getPermissionsAsync()
      setIsDenied(status === 'denied')
    } catch {
      setIsDenied(false)
    }
  }, [])

  useEffect(() => {
    checkStatus()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkStatus()
    })
    return () => subscription.remove()
  }, [checkStatus])

  if (!isDenied) return null

  const openSettings = () => {
    Linking.openSettings()
  }

  return (
    <View style={styles.container}>
      <Text variant="body2" color="low" onPress={openSettings}>
        <FormattedMessage
          id="pushDeniedHint.body"
          defaultMessage="Push notifications are turned off for this app."
        />
      </Text>
      <Button mode="outlined" size="small" onPress={openSettings}>
        <FormattedMessage id="pushDeniedHint.openSettings" defaultMessage="Open Settings" />
      </Button>
    </View>
  )
}

export default PushDeniedHint
