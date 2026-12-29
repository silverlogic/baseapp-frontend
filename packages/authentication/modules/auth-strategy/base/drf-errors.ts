export const toCamelCase = (key: string): string =>
  key.replace(/_+([a-z0-9])/g, (_, char: string) => char.toUpperCase())

/**
 * Reads the error body from an API error: `response.data`, or a JSON string in `message`.
 * Returns null when neither is an object.
 */
export function parseErrorPayload(error: unknown): Record<string, any> | null {
  if (typeof error !== 'object' || !error) {
    return null
  }

  const responseData = (error as any).response?.data
  if (responseData && typeof responseData === 'object') {
    return responseData
  }

  const errorMessage = (error as any).message
  if (typeof errorMessage === 'string') {
    try {
      const parsedMessage = JSON.parse(errorMessage)
      if (parsedMessage && typeof parsedMessage === 'object') {
        return parsedMessage
      }
    } catch {
      return null
    }
  }

  return null
}

const toMessages = (value: unknown): string[] | null => {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string')) {
    return value as string[]
  }
  return null
}

/**
 * Maps a DRF validation body (`{ field: [msg] }`, plus `detail` / `non_field_errors`) into
 * camelCase field errors. Returns null when the body is not shaped like one.
 */
export function mapDrfErrorsToFields(
  payload: unknown,
): { fieldErrors: Record<string, string[]>; message?: string } | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null
  const body = payload as Record<string, unknown>
  if ('errors' in body) return null

  const parsed = Object.entries(body).map(
    ([key, value]) => [key, value, toMessages(value)] as const,
  )
  if (parsed.some(([, , messages]) => !messages)) return null

  const fieldErrors: Record<string, string[]> = {}
  let message: string | undefined
  let invalid = false
  parsed.forEach(([key, value, messages]) => {
    if (key === 'detail' || key === 'non_field_errors') {
      message ??= messages![0]
    } else if (Array.isArray(value)) {
      fieldErrors[toCamelCase(key)] = messages!
    } else {
      invalid = true
    }
  })

  if (invalid) return null
  if (!message && Object.keys(fieldErrors).length === 0) return null
  return { fieldErrors, message }
}
