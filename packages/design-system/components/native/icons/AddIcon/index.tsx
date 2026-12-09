import { FC } from 'react'

import Svg, { Path } from 'react-native-svg'

import { useTheme } from '../../../../providers/native'
import { SvgIconProps } from '../types'

const AddIcon: FC<SvgIconProps> = ({
  isActive = false,
  color,
  width = '20',
  height = '20',
  ...props
}) => {
  const { colors } = useTheme()

  const defaultColor = color ?? colors.object.high
  const svgColor = isActive ? colors.primary.high : defaultColor

  return (
    <Svg width={width} height={height} viewBox="0 0 20 20" color={svgColor} fill="none" {...props}>
      <Path
        d="M15.8333 9.33333H10.6667V4.16667C10.6667 3.83333 10.4167 3.5 10 3.5C9.58333 3.5 9.33333 3.83333 9.33333 4.16667V9.33333H4.16667C3.83333 9.33333 3.5 9.58333 3.5 10C3.5 10.4167 3.75 10.6667 4.16667 10.6667H9.33333V15.8333C9.33333 16.1667 9.58333 16.5 10 16.5C10.4167 16.5 10.6667 16.25 10.6667 15.8333V10.6667H15.8333C16.1667 10.6667 16.5 10.4167 16.5 10C16.5 9.58333 16.1667 9.33333 15.8333 9.33333Z"
        fill="currentColor"
      />
    </Svg>
  )
}

export default AddIcon
