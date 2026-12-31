import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, buttonVariants, Callout, LabelledSeparator } from '@project-manager/ui';
import { EnvelopeSimpleIcon, FingerprintIcon, LinkSimpleIcon } from '@project-manager/ui/icons';

import { SocialSignInButtons } from '$/features/auth/components/SocialSignInButtons';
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

  const { socialProviders } = methods;

  if (socialProviders.length === 0 && !shown.passkey && !shown.code && !shown.link) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      <LabelledSeparator>{t('signIn.or')}</LabelledSeparator>

      <SocialSignInButtons providers={socialProviders} redirect={redirect} />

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
