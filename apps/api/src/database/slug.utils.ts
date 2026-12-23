// NFD splits an accent from its Latin letter so it can go; NFC puts every other script back
// together, and Arabic and other non-Latin letters stay as they are.
export function toSlug(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/(?<=\p{Script=Latin})[\u0300-\u036F]+/gu, '')
    .normalize('NFC')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/g, '');
}
