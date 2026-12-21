import { FC, PropsWithChildren } from 'react'

import { render, screen, userEvent, waitFor } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material'
import { useForm } from 'react-hook-form'

import TextareaField from '..'

// The shared test wrapper's theme is `{}`; baseapp's TextField reads theme.breakpoints.
const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <ThemeProvider theme={createTheme()}>{children}</ThemeProvider>
)

const BioForm = () => {
  const { control, handleSubmit } = useForm({
    defaultValues: { bio: '' },
    resolver: async (values) =>
      values.bio
        ? { values, errors: {} }
        : { values: {}, errors: { bio: { type: 'required', message: 'Required' } } },
  })
  return (
    <form onSubmit={handleSubmit(() => {})}>
      <TextareaField label="Bio" name="bio" control={control} />
      <button type="submit">Save</button>
    </form>
  )
}

describe('TextareaField (controlled) focus on error', () => {
  it('focuses the visible <textarea> after a failed submit', async () => {
    const user = userEvent.setup()
    render(<BioForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Save' }))

    // MUI's TextareaAutosize also renders a hidden (aria-hidden) shadow textarea.
    const textarea = screen.getByRole('textbox', { name: 'Bio' })
    expect(textarea.tagName).toBe('TEXTAREA')
    await waitFor(() => expect(textarea).toHaveFocus())
  })
})
