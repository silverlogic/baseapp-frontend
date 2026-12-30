import { render, screen } from '@testing-library/react'

import MentionChip from '../index'

describe('MentionChip', () => {
  it.each(['/jane-doe', 'jane-doe'])("links %s to the profile's own path", (urlPath) => {
    render(<MentionChip urlPath={urlPath}>@Jane Doe</MentionChip>)

    expect(screen.getByRole('link', { name: '@Jane Doe' }).getAttribute('href')).toBe('/jane-doe')
  })

  it('is plain text when the profile has no path', () => {
    render(<MentionChip urlPath="">@Jane Doe</MentionChip>)

    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('@Jane Doe')).toBeTruthy()
  })
})
