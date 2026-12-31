import { TOTP_SECRET_GROUP } from '$/features/auth/model/two-factor.constants';

export function totpSecretFromUri(uri: string): string {
  const secret = URL.parse(uri)?.searchParams.get('secret') ?? '';

  return (secret.match(TOTP_SECRET_GROUP) ?? []).join(' ');
}
