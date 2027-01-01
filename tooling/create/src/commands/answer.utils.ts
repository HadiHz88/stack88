export async function answer<T>(
  given: T | undefined,
  prompting: boolean,
  ask: () => Promise<T>,
  fallback: T,
): Promise<T> {
  if (given !== undefined) {
    return given;
  }

  return prompting ? ask() : fallback;
}
