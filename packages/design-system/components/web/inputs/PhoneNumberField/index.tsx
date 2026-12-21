'use client'

import { FC } from 'react'

import { withController } from '@baseapp-frontend/utils'

import { useForkRef } from '@mui/material'
import { defaultCountries, usePhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'

import { PureTextField } from '../TextField'
import { CountrySelect } from './CountrySelect'
import { InputAdornment } from './styled'
import { PhoneNumberFieldProps } from './types'

/**
 * This is a TextField component that supports phone number formatting and validation.
 *
 * @description
 * This is a **BaseApp** feature.
 *
 * Developers can freely edit this to suit the project's needs.
 *
 * If you believe your changes should be in the BaseApp, please read the **CONTRIBUTING.md** guide.
 */
const PhoneNumberField: FC<PhoneNumberFieldProps> = ({
  value,
  onChange,
  defaultCountry,
  optionProps,
  selectProps,
  countryNameProps,
  countryDialCodeProps,
  inputRef: inputRefProp,
  ...props
}) => {
  const { inputValue, handlePhoneValueChange, inputRef, country, setCountry } = usePhoneInput({
    defaultCountry,
    value,
    countries: defaultCountries,
    onChange: (data: any) => {
      onChange?.(data.phone)
    },
  })
  // The library moves the caret through its own ref, so `{...props}` must not replace it.
  const handleInputRef = useForkRef(inputRef, inputRefProp)

  return (
    <PureTextField
      value={inputValue}
      onChange={handlePhoneValueChange}
      type="tel"
      inputRef={handleInputRef}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <CountrySelect
              setCountry={setCountry}
              country={country}
              selectProps={selectProps}
              countryNameProps={countryNameProps}
              countryDialCodeProps={countryDialCodeProps}
              optionProps={optionProps}
            />
          </InputAdornment>
        ),
      }}
      {...props}
    />
  )
}

export default withController(PhoneNumberField)
