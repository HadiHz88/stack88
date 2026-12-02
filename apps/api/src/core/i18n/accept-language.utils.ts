export function parseAcceptLanguage(acceptLanguage?: string): string[] {
  if (!acceptLanguage) {
    return [];
  }

  return acceptLanguage
    .split(',')
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(';');
      const tag = rawTag?.trim() ?? '';
      const qParam = params.find((param) => param.trim().startsWith('q='));
      const q = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag, q: Number.isFinite(q) ? q : 0 };
    })
    .filter(({ tag, q }) => tag.length > 0 && tag !== '*' && q > 0)
    .toSorted((a, b) => b.q - a.q)
    .map(({ tag }) => tag);
}
