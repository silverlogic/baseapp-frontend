import { FC, PropsWithChildren, Ref, createRef } from 'react'

import { render, screen, userEvent, waitFor } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material'
import { useForm } from 'react-hook-form'

import PhoneNumberField from '..'

// The shared test wrapper's theme is `{}`; baseapp's TextField reads theme.breakpoints.
const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <ThemeProvider theme={createTheme()}>{children}</ThemeProvider>
)

// Capture the library's own input ref: it moves the caret through it, so ours must not replace it.
const mockLibraryRefs: Array<{ current: HTMLInputElement | null }> = []
jest.mock('react-international-phone', () => {
  const actual = jest.requireActual('react-international-phone')
  return {
    ...actual,
    usePhoneInput: (config: any) => {
      const result = actual.usePhoneInput(config)
      mockLibraryRefs.push(result.inputRef)
      return result
    },
  }
})

const PhoneForm = ({ inputRef }: { inputRef?: Ref<HTMLInputElement> }) => {
  const { control, handleSubmit } = useForm({
    defaultValues: { phone: '' },
    resolver: async (values) =>
      values.phone.replace(/\D/g, '').length >= 11
        ? { values, errors: {} }
        : { values: {}, errors: { phone: { type: 'invalid', message: 'Invalid phone' } } },
  })
  return (
    <form onSubmit={handleSubmit(() => {})}>
      <PhoneNumberField
        label="Phone"
        name="phone"
        control={control}
        defaultCountry="us"
        inputRef={inputRef}
      />
      <button type="submit">Save</button>
    </form>
  )
}

describe('PhoneNumberField (controlled)', () => {
  it('formats as you type, and the library, the caller and RHF all get the tel <input>', async () => {
    const user = userEvent.setup()
    const inputRef = createRef<HTMLInputElement>()
    render(<PhoneForm inputRef={inputRef} />, { wrapper: Wrapper })
    const input = screen.getByRole('textbox', { name: 'Phone' })

    expect(input).toHaveAttribute('type', 'tel')
    expect(mockLibraryRefs.at(-1)?.current).toBe(input)
    expect(inputRef.current).toBe(input)

    await user.type(input, '5551234567')
    expect(input).toHaveValue('+1 (555) 123-4567')
    expect(mockLibraryRefs.at(-1)?.current).toBe(input)
  })

  it('focuses the tel <input> (not the country select) after a failed submit', async () => {
    const user = userEvent.setup()
    render(<PhoneForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveFocus())
  })
})
