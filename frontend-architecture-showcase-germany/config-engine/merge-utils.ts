export function deepMerge<T extends Record<string, unknown>>(
  ...sources: Array<Partial<T> | undefined>
): T {
  const result: Record<string, unknown> = {};

  for (const source of sources) {
    if (!source) continue;

    for (const [key, value] of Object.entries(source)) {
      const existing = result[key];

      if (
        isPlainObject(existing) &&
        isPlainObject(value)
      ) {
        result[key] = deepMerge(
          existing as Record<string, unknown>,
          value as Record<string, unknown>,
        );
      } else if (value !== undefined) {
        result[key] = value;
      }
    }
  }

  return result as T;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getNestedValue(
  config: Record<string, unknown>,
  key: string,
): unknown {
  return key.split('.').reduce<unknown>((acc, segment) => {
    if (acc === null || acc === undefined) return undefined;
    if (typeof acc !== 'object') return undefined;
    return (acc as Record<string, unknown>)[segment];
  }, config);
}
