import { FC, PropsWithChildren, Ref, createRef, useState } from 'react'

import { render, screen, userEvent, waitFor } from '@baseapp-frontend/test'

import { MenuItem, ThemeProvider, createTheme } from '@mui/material'
import { FieldErrors, FieldValues, Resolver, useForm } from 'react-hook-form'

import TextField from '..'

// The shared test wrapper's theme is `{}`; baseapp's TextField reads theme.breakpoints.
const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <ThemeProvider theme={createTheme()}>{children}</ThemeProvider>
)

const requiredResolver: Resolver<FieldValues> = async (values) => {
  const errors: FieldErrors = {}
  Object.entries(values).forEach(([key, value]) => {
    if (!value) errors[key] = { type: 'required', message: 'Required' }
  })
  return Object.keys(errors).length ? { values: {}, errors } : { values, errors: {} }
}

const NameForm = ({ inputRef }: { inputRef?: Ref<HTMLInputElement> }) => {
  const { control, handleSubmit } = useForm({
    defaultValues: { name: '' },
    resolver: requiredResolver,
  })
  return (
    <form onSubmit={handleSubmit(() => {})}>
      <TextField label="Name" name="name" control={control} inputRef={inputRef} />
      <button type="submit">Save</button>
    </form>
  )
}

const KindForm = () => {
  const [isShown, setIsShown] = useState(true)
  const { control, handleSubmit, formState } = useForm({
    defaultValues: { kind: '' },
    resolver: requiredResolver,
  })
  return (
    <form onSubmit={handleSubmit(() => {})}>
      {isShown && (
        <TextField select label="Kind" name="kind" control={control}>
          <MenuItem value="a">A</MenuItem>
        </TextField>
      )}
      <button type="button" onClick={() => setIsShown(false)}>
        Hide
      </button>
      <button type="submit">Save</button>
      <output data-testid="submit-count">{formState.submitCount}</output>
      <output data-testid="is-submitting">{String(formState.isSubmitting)}</output>
    </form>
  )
}

describe('TextField (controlled) focus on error', () => {
  it('focuses the <input>, not the root <div>, after a failed submit', async () => {
    const user = userEvent.setup()
    render(<NameForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus())
  })

  it("still hands a caller's inputRef the <input>", async () => {
    const user = userEvent.setup()
    const inputRef = createRef<HTMLInputElement>()
    render(<NameForm inputRef={inputRef} />, { wrapper: Wrapper })

    expect(inputRef.current).toBe(screen.getByRole('textbox', { name: 'Name' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(inputRef.current).toHaveFocus())
  })

  it('select mode: focuses the select after a failed submit', async () => {
    const user = userEvent.setup()
    render(<KindForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus())
  })

  it('select mode, unmounted: the submit still completes (focus does not throw)', async () => {
    const user = userEvent.setup()
    render(<KindForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Hide' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.getByTestId('submit-count')).toHaveTextContent('1'))
    expect(screen.getByTestId('is-submitting')).toHaveTextContent('false')
  })
})
