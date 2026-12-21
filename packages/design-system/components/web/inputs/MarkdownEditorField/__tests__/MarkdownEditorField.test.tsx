import { FC, PropsWithChildren, Ref, createRef } from 'react'

import { render, screen, userEvent, waitFor } from '@baseapp-frontend/test'

import { ThemeProvider, createTheme } from '@mui/material'
import { UseFormReturn, useForm } from 'react-hook-form'

import MarkdownEditorField from '..'

// The MDX editor (next/dynamic + Lexical) does not run in jsdom: stand in for its methods.
const mockEditorFocus = jest.fn()
jest.mock('../ForwardRefEditor', () => {
  const React = jest.requireActual('react')
  return {
    ForwardRefEditor: React.forwardRef((props: any, ref: any) => {
      React.useImperativeHandle(ref, () => ({
        focus: mockEditorFocus,
        getMarkdown: () => props.markdown ?? '',
        setMarkdown: () => {},
        insertMarkdown: () => {},
      }))
      return React.createElement('div', { 'data-testid': 'mdx-editor' })
    }),
  }
})

// EditorContainer's styles read theme.palette.background.neutral (baseapp theme key).
const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <ThemeProvider theme={createTheme({ palette: { background: { neutral: '#F4F6F8' } } } as any)}>
    {children}
  </ThemeProvider>
)

type Values = { body: string }
let form: UseFormReturn<Values>

const BodyForm = ({ inputRef }: { inputRef?: Ref<HTMLInputElement> }) => {
  form = useForm<Values>({
    defaultValues: { body: '' },
    resolver: async (values) =>
      values.body
        ? { values, errors: {} }
        : { values: {}, errors: { body: { type: 'required', message: 'Required' } } },
  })
  return (
    <form onSubmit={form.handleSubmit(() => {})}>
      <MarkdownEditorField name="body" control={form.control} inputRef={inputRef} />
      <button type="submit">Send</button>
    </form>
  )
}

describe('MarkdownEditorField (controlled)', () => {
  beforeEach(() => mockEditorFocus.mockClear())

  it("RHF's focus pass reaches the editor through the proxy after a failed submit", async () => {
    const user = userEvent.setup()
    render(<BodyForm />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() =>
      expect(mockEditorFocus).toHaveBeenCalledWith(undefined, {
        preventScroll: undefined,
        defaultSelection: 'rootEnd',
      }),
    )
  })

  it("still hands a caller's inputRef the proxy (SocialInput → SocialTextField chain)", () => {
    const inputRef = createRef<HTMLInputElement>()
    render(<BodyForm inputRef={inputRef} />, { wrapper: Wrapper })

    expect(inputRef.current?.value).toBe('')
    inputRef.current?.focus()
    expect(mockEditorFocus).toHaveBeenCalledTimes(1)
  })

  it('setFocus with shouldSelect does not throw on the proxy (it has no select())', () => {
    render(<BodyForm />, { wrapper: Wrapper })

    expect(() => form.setFocus('body', { shouldSelect: true })).not.toThrow()
    expect(mockEditorFocus).toHaveBeenCalledTimes(1)
  })
})
