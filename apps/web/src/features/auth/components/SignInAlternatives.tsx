import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, buttonVariants, Callout, Separator, Text } from '@stack88/ui';
import { EnvelopeSimpleIcon, FingerprintIcon, LinkSimpleIcon } from '@stack88/ui/icons';

import { usePasskeySignIn } from '$/features/auth/hooks/usePasskeySignIn';
import type { AuthMethodFlags } from '$/features/auth/model/auth.types';
import { signInAlternatives } from '$/features/auth/utils/auth-config.utils';

type Props = {
  methods: AuthMethodFlags;
  redirect: string | undefined;
};

export function SignInAlternatives({ methods, redirect }: Props) {
  const { t } = useTranslation('auth');
  const passkey = usePasskeySignIn(redirect);
  const shown = signInAlternatives(methods, passkey.isSupported);

  if (!shown.passkey && !shown.code && !shown.link) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <Text variant="caption">{t('signIn.or')}</Text>
        <Separator className="flex-1" />
      </div>

      {shown.passkey ? (
        <Button loading={passkey.isPending} onClick={passkey.signIn} variant="outline">
          <FingerprintIcon aria-hidden="true" className="size-4" />
          {t('signIn.withPasskey')}
        </Button>
      ) : null}
      {shown.code ? (
        <Link
          className={buttonVariants({ variant: 'outline' })}
          search={{ redirect }}
          to="/sign-in/code"
        >
          <EnvelopeSimpleIcon aria-hidden="true" className="size-4" />
          {t('signIn.withCode')}
        </Link>
      ) : null}
      {shown.link ? (
        <Link
          className={buttonVariants({ variant: 'outline' })}
          search={{ redirect }}
          to="/sign-in/link"
        >
          <LinkSimpleIcon aria-hidden="true" className="size-4" />
          {t('signIn.withLink')}
        </Link>
      ) : null}

      {passkey.errorMessage === null ? null : (
        <Callout variant="danger">{passkey.errorMessage}</Callout>
      )}
    </div>
  );
}
