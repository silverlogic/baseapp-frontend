import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { TextInput } from '@baseapp-frontend/design-system/components/native/inputs'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { BottomSheetTextInput } from '@gorhom/bottom-sheet'
import { FormattedMessage, useIntl } from 'react-intl'

import { REPORT_MESSAGES } from '../../../../common'
import { styles } from './styles'
import { TextStepProps } from './types'

const TextStep: FC<TextStepProps> = ({
  reportText,
  onChangeReportText,
  onSubmit,
  isSubmitting,
}) => {
  const intl = useIntl()

  return (
    <>
      <View style={styles.intro}>
        <Text variant="h5" color="high" style={styles.centered}>
          <FormattedMessage {...REPORT_MESSAGES.textTitle} />
        </Text>
        <Text variant="body2" color="low" style={styles.centered}>
          <FormattedMessage {...REPORT_MESSAGES.textDescription} />
        </Text>
      </View>
      <TextInput
        mode="outlined"
        multiline
        value={reportText}
        onChangeText={onChangeReportText}
        placeholder={intl.formatMessage(REPORT_MESSAGES.textPlaceholder)}
        style={styles.input}
        // The sheet only moves out of the keyboard's way for its own text input.
        render={(inputProps) => <BottomSheetTextInput {...inputProps} />}
      />
      <Button mode="contained" loading={isSubmitting} disabled={isSubmitting} onPress={onSubmit}>
        <FormattedMessage {...REPORT_MESSAGES.submit} />
      </Button>
    </>
  )
}

export default TextStep
