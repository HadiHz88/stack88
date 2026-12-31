import { useTranslation } from 'react-i18next';

import type { SocialProvider } from '@project-manager/schemas';
import { Button, Callout } from '@project-manager/ui';
import { AppleLogoIcon, GithubLogoIcon, GoogleLogoIcon } from '@project-manager/ui/icons';

import { useSocialSignIn } from '$/features/auth/hooks/useSocialSignIn';
import { SOCIAL_PROVIDER_NAMES } from '$/features/auth/model/auth.constants';

type Props = {
  providers: readonly SocialProvider[];
  redirect: string | undefined;
};

const PROVIDER_ICONS = {
  google: GoogleLogoIcon,
  apple: AppleLogoIcon,
  github: GithubLogoIcon,
} as const satisfies Record<SocialProvider, unknown>;

export function SocialSignInButtons({ providers, redirect }: Props) {
  const { t } = useTranslation('auth');
  const { signIn, pendingProvider, errorMessage } = useSocialSignIn(redirect);

  return (
    <>
      {providers.map((provider) => {
        const Icon = PROVIDER_ICONS[provider];

        return (
          <Button
            disabled={pendingProvider !== null}
            key={provider}
            loading={pendingProvider === provider}
            onClick={() => signIn(provider)}
            variant="outline"
          >
            <Icon aria-hidden="true" className="size-4" />
            {t('signIn.withProvider', { provider: SOCIAL_PROVIDER_NAMES[provider] })}
          </Button>
        );
      })}
      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
    </>
  );
}
