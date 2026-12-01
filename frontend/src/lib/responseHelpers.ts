const DEFAULT_ARRAY_KEYS = ['items', 'results', 'data', 'records', 'list']

export function extractArray<T = any>(
  payload: unknown,
  candidateKeys: string[] | string = DEFAULT_ARRAY_KEYS
): T[] {
  if (Array.isArray(payload)) {
    return payload as T[]
  }
  if (!payload || typeof payload !== 'object') {
    return []
  }

  const record = payload as Record<string, unknown>
  const keys = Array.isArray(candidateKeys)
    ? [...candidateKeys, ...DEFAULT_ARRAY_KEYS]
    : [candidateKeys, ...DEFAULT_ARRAY_KEYS]

  for (const key of keys) {
    const value = record[key]
    if (Array.isArray(value)) {
      return value as T[]
    }
  }

  return []
}
