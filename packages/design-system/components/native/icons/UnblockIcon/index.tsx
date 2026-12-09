import { FC } from 'react'

import Svg, { Path } from 'react-native-svg'

import { useTheme } from '../../../../providers/native'
import { SvgIconProps } from '../types'

const UnblockIcon: FC<SvgIconProps> = ({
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
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83333 8.95833C5.25768 8.95833 4.79167 9.42434 4.79167 10V15.8333C4.79167 16.409 5.25768 16.875 5.83333 16.875H14.1667C14.7423 16.875 15.2083 16.409 15.2083 15.8333V10C15.2083 9.42434 14.7423 8.95833 14.1667 8.95833H5.83333ZM3.54167 10C3.54167 8.73399 4.56732 7.70833 5.83333 7.70833H14.1667C15.4327 7.70833 16.4583 8.73399 16.4583 10V15.8333C16.4583 17.0993 15.4327 18.125 14.1667 18.125H5.83333C4.56732 18.125 3.54167 17.0993 3.54167 15.8333V10Z"
        fill="currentColor"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.17237 4.8661C6.60486 3.15389 8.14496 1.875 10 1.875C12.186 1.875 13.9583 3.64732 13.9583 5.83333C13.9583 6.17851 13.6785 6.45833 13.3333 6.45833C12.9882 6.45833 12.7083 6.17851 12.7083 5.83333C12.7083 4.33768 11.4957 3.125 10 3.125C8.73837 3.125 7.6818 3.99445 7.3843 5.17223C7.29977 5.5069 6.95994 5.70967 6.62527 5.62513C6.2906 5.5406 6.08783 5.20077 6.17237 4.8661Z"
        fill="currentColor"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.3333 5.20833C13.6785 5.20833 13.9583 5.48816 13.9583 5.83333V8.33333C13.9583 8.67851 13.6785 8.95833 13.3333 8.95833C12.9882 8.95833 12.7083 8.67851 12.7083 8.33333V5.83333C12.7083 5.48816 12.9882 5.20833 13.3333 5.20833Z"
        fill="currentColor"
      />
    </Svg>
  )
}

export default UnblockIcon
