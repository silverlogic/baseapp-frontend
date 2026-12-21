import { ChangeEventHandler, FocusEventHandler, ReactNode, Ref, createRef } from 'react'

import { render, screen, userEvent, waitFor } from '@baseapp-frontend/test'

import { FieldErrors, Resolver, useForm } from 'react-hook-form'

import withController from '..'

// No Controller mock here: real useForm + handleSubmit.
type FieldProps = {
  name?: string
  value?: string
  onChange?: ChangeEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
  error?: boolean
  helperText?: ReactNode
  inputRef?: Ref<HTMLInputElement>
  ref?: Ref<HTMLDivElement>
}

// Shaped like MUI's TextField: a root <div> around the <input>, which only `inputRef` reaches.
const Field = ({ name, value, onChange, onBlur, inputRef, ref }: FieldProps) => (
  <div data-testid={`${name}-root`} ref={ref}>
    <input
      aria-label={name}
      name={name}
      value={value ?? ''}
      onChange={onChange}
      onBlur={onBlur}
      ref={inputRef}
    />
  </div>
)
const ControlledField = withController(Field)

type Values = { first: string; second: string }

const resolver: Resolver<Values> = async (values) => {
  const errors: FieldErrors<Values> = {}
  if (!values.first) errors.first = { type: 'required', message: 'Required' }
  if (!values.second) errors.second = { type: 'required', message: 'Required' }
  return Object.keys(errors).length ? { values: {}, errors } : { values, errors: {} }
}

const Form = ({ firstInputRef }: { firstInputRef?: Ref<HTMLInputElement> }) => {
  const { control, handleSubmit } = useForm<Values>({
    defaultValues: { first: '', second: '' },
    resolver,
  })

  return (
    <form onSubmit={handleSubmit(() => {})}>
      <ControlledField name="first" control={control} inputRef={firstInputRef} />
      <ControlledField name="second" control={control} />
      <button type="submit">Submit</button>
    </form>
  )
}

describe('withController focus on error (real react-hook-form)', () => {
  it('focuses the first invalid <input> after a failed submit, then the next one', async () => {
    const user = userEvent.setup()
    render(<Form />)

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await waitFor(() => expect(screen.getByLabelText('first')).toHaveFocus())

    await user.type(screen.getByLabelText('first'), 'filled')
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await waitFor(() => expect(screen.getByLabelText('second')).toHaveFocus())
  })

  it("keeps a caller's inputRef working alongside RHF's", async () => {
    const user = userEvent.setup()
    const firstInputRef = createRef<HTMLInputElement>()
    render(<Form firstInputRef={firstInputRef} />)

    expect(firstInputRef.current).toBe(screen.getByLabelText('first'))

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await waitFor(() => expect(screen.getByLabelText('first')).toHaveFocus())
  })
})
