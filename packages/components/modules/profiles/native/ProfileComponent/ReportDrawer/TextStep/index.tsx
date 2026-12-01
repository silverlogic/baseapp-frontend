import { ComponentProps, FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { BottomDrawerHeader } from '@baseapp-frontend/design-system/components/native/drawers'
import { TextInput } from '@baseapp-frontend/design-system/components/native/inputs'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { BottomSheetTextInput } from '@gorhom/bottom-sheet'
import { FormattedMessage, useIntl } from 'react-intl'

import { REPORT_FLOW_MESSAGES } from '../../../../common'
import { PROFILE_TEST_IDS } from '../../constants'
import { styles } from '../styles'
import { ReportStepProps } from '../types'

/** Step 3: free-text description, submit disabled until something is typed. */
const TextStep: FC<ReportStepProps> = ({ flow }) => {
  const intl = useIntl()

  return (
    <>
      <BottomDrawerHeader
        title={intl.formatMessage(REPORT_FLOW_MESSAGES.title)}
        onBack={flow.goBack}
      />
      <View style={styles.info}>
        <Text variant="subtitle1" color="high" style={styles.centered} numberOfLines={1}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.textTitle} />
        </Text>
        <Text variant="caption" color="high" style={styles.notice}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.textDescription} />
        </Text>
      </View>
      <View style={styles.inputWrapper}>
        <TextInput
          mode="outlined"
          // gorhom only lifts the sheet above the keyboard for its own input component
          // eslint-disable-next-line react/no-unstable-nested-components
          render={(inputProps) => (
            <BottomSheetTextInput {...(inputProps as ComponentProps<typeof BottomSheetTextInput>)} />
          )}
          multiline
          numberOfLines={4}
          value={flow.reportText}
          onChangeText={flow.setReportText}
          placeholder={intl.formatMessage(REPORT_FLOW_MESSAGES.textPlaceholder)}
          style={styles.input}
          testID={PROFILE_TEST_IDS.reportText}
        />
      </View>
      <View style={styles.buttons}>
        <Button
          size="medium"
          mode="contained"
          color="primary"
          disabled={!flow.canSubmit}
          onPress={flow.submit}
          style={styles.fullWidth}
          testID={PROFILE_TEST_IDS.reportSubmit}
        >
          <FormattedMessage {...REPORT_FLOW_MESSAGES.submit} />
        </Button>
      </View>
    </>
  )
}

export default TextStep
