import { FC, Suspense } from 'react'

import { BottomDrawer } from '@baseapp-frontend/design-system/components/native/drawers'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { ActivityIndicator } from 'react-native'

import { REPORT_STEPS, useReportFlow } from '../../../common'
import { PROFILE_TEST_IDS } from '../constants'
import ConfirmationStep from './ConfirmationStep'
import ReasonsStep from './ReasonsStep'
import SubTypesStep from './SubTypesStep'
import SummaryStep from './SummaryStep'
import TextStep from './TextStep'
import { styles } from './styles'
import { ReportDrawerContentProps, ReportDrawerProps } from './types'

/** 55 % fits every step; the 90 % point is what `keyboardBehavior="extend"` grows to on the text step. */
const SNAP_POINTS = ['55%', '90%']

const ReportDrawerContent: FC<ReportDrawerContentProps> = ({ targetId, onClose }) => {
  const flow = useReportFlow({ targetId, onClose })

  switch (flow.step) {
    case REPORT_STEPS.subTypes:
      return <SubTypesStep flow={flow} />
    case REPORT_STEPS.text:
      return <TextStep flow={flow} />
    case REPORT_STEPS.summary:
      return <SummaryStep flow={flow} />
    case REPORT_STEPS.confirmation:
      return <ConfirmationStep flow={flow} onClose={onClose} />
    default:
      return <ReasonsStep flow={flow} />
  }
}

/**
 * The 5-step report sheet. gorhom's modal mounts its children only
 * while presented, so the reasons query runs on open and the flow resets on dismiss.
 */
const ReportDrawer: FC<ReportDrawerProps> = ({ bottomDrawerRef, targetId }) => {
  const theme = useTheme()
  const onClose = () => bottomDrawerRef.current?.dismiss()

  return (
    <BottomDrawer
      bottomDrawerRef={bottomDrawerRef}
      handleSheetChanges={() => {}}
      snapPoints={SNAP_POINTS}
      enableDynamicSizing={false}
      keyboardBehavior="extend"
      keyboardBlurBehavior="restore"
    >
      <View style={styles.content} testID={PROFILE_TEST_IDS.reportDrawer}>
        <Suspense
          fallback={
            <View style={styles.loading}>
              <ActivityIndicator color={theme.colors.primary.main} />
            </View>
          }
        >
          <ReportDrawerContent targetId={targetId} onClose={onClose} />
        </Suspense>
      </View>
    </BottomDrawer>
  )
}

export default ReportDrawer
