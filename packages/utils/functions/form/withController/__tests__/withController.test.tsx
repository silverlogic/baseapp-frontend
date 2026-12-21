import { createRef } from 'react'

import { render, userEvent } from '@baseapp-frontend/test'

import withController from '..'

const mockFieldOnChange = jest.fn()
const mockFieldOnBlur = jest.fn()
const mockFieldRef = jest.fn()

jest.mock('react-hook-form', () => ({
  ...jest.requireActual('react-hook-form'),
  Controller: ({ render: r }: { render: any }) =>
    r({
      field: {
        onChange: mockFieldOnChange,
        onBlur: mockFieldOnBlur,
        ref: mockFieldRef,
      },
      fieldState: {},
    }),
}))

describe('withController', () => {
  // Like MUI's TextField: `ref` would reach the root <div>, `inputRef` reaches the <input>.
  const TestComponent = ({ ref, inputRef, ...props }: any) => (
    <div data-testid="test-root" ref={ref}>
      <input data-testid="test-input" ref={inputRef} {...props} />
    </div>
  )
  const WrappedComponent = withController(TestComponent)

  it('should render the Controller component if control prop is provided', () => {
    const { queryByTestId } = render(<WrappedComponent name="test" control={{}} />)
    expect(queryByTestId('test-input')).toBeInTheDocument()
  })

  it('should directly render the passed component if control prop is not provided', () => {
    const { queryByTestId } = render(<WrappedComponent name="test" helperText="some helper" />)
    const testComponent = queryByTestId('test-input')

    expect(testComponent).toHaveAttribute('name', 'test')
    expect(testComponent).toHaveAttribute('helperText', 'some helper')
  })

  it('should pass down the correct props', () => {
    const { queryByTestId } = render(
      <WrappedComponent name="test" someProp="prop" control={{}} helperText="some helper" />,
    )
    const testComponent = queryByTestId('test-input')

    expect(testComponent).toHaveAttribute('name', 'test')
    expect(testComponent).toHaveAttribute('someProp', 'prop')
    expect(testComponent).toHaveAttribute('helperText', 'some helper')
  })

  it("should trigger the passed onChange function and the built-in Controller's onChange when the component's onChange is called", async () => {
    const user = userEvent.setup()
    const mockOnChange = jest.fn()
    const { findByTestId } = render(
      <WrappedComponent name="test" control={{}} onChange={mockOnChange} />,
    )

    const testComponent = await findByTestId('test-input')
    await user.type(testComponent, 'test')

    expect(mockOnChange).toHaveBeenCalledTimes(4)
    expect(mockFieldOnChange).toHaveBeenCalledTimes(4)
  })

  it("should trigger the passed onBlur function and the built-in Controller's onBlur when the component's onBlur is called", async () => {
    const user = userEvent.setup()
    const mockOnBlur = jest.fn()
    const { findByTestId } = render(
      <WrappedComponent name="test" control={{}} onBlur={mockOnBlur} />,
    )

    const testComponent = await findByTestId('test-input')
    await user.type(testComponent, 'test')
    await user.tab()

    expect(mockOnBlur).toHaveBeenCalledTimes(1)
    expect(mockFieldOnBlur).toHaveBeenCalledTimes(1)
  })

  it("should register the element behind inputRef with RHF's field.ref, never the root", () => {
    mockFieldRef.mockClear()
    const { getByTestId } = render(<WrappedComponent name="test" control={{}} />)
    const input = getByTestId('test-input')

    expect(mockFieldRef).toHaveBeenCalled()
    const target = mockFieldRef.mock.calls.at(-1)[0]
    target.focus()
    expect(getByTestId('test-root')).not.toHaveFocus()
    expect(input).toHaveFocus()
    // RHF's setFocus(name, { shouldSelect: true }) and native validation call these.
    expect(() => target.select()).not.toThrow()
    expect(() => target.setCustomValidity('')).not.toThrow()
    expect(target.reportValidity()).toBe(true)
  })

  it('should still hand a caller inputRef the element (object and callback refs)', () => {
    mockFieldRef.mockClear()
    const objectRef = createRef<HTMLInputElement>()
    const callbackRef = jest.fn()
    const { getByTestId, rerender } = render(
      <WrappedComponent name="test" control={{}} inputRef={objectRef} />,
    )
    expect(objectRef.current).toBe(getByTestId('test-input'))

    rerender(<WrappedComponent name="test" control={{}} inputRef={callbackRef} />)
    expect(callbackRef).toHaveBeenLastCalledWith(getByTestId('test-input'))
    expect(mockFieldRef).toHaveBeenCalled()
  })

  it('should not touch the uncontrolled path: no inputRef is added', () => {
    mockFieldRef.mockClear()
    const objectRef = createRef<HTMLInputElement>()
    const { getByTestId } = render(<WrappedComponent name="test" inputRef={objectRef} />)

    expect(objectRef.current).toBe(getByTestId('test-input'))
    expect(mockFieldRef).not.toHaveBeenCalled()
  })
})
