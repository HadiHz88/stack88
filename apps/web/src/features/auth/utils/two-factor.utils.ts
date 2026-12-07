const SECRET_GROUP = /.{1,4}/g;

export function totpSecretFromUri(uri: string): string {
  const secret = URL.parse(uri)?.searchParams.get('secret') ?? '';

  return (secret.match(SECRET_GROUP) ?? []).join(' ');
}
