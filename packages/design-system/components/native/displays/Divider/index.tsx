import { FC } from 'react'

import { useTheme } from '../../../../providers/native'
import View from '../../views/View'
import { createStyles } from './styles'
import { DividerProps } from './types'

/** Thin horizontal rule (1px, `surface.border`) separating sheet or list sections. */
const Divider: FC<DividerProps> = ({ style, testID }) => {
  const theme = useTheme()
  const styles = createStyles(theme)

  return <View style={[styles.divider, style]} testID={testID} />
}

export default Divider
