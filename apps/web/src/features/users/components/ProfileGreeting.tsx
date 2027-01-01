import { useTranslation } from 'react-i18next';

import { Text } from '@stack88/ui';

import { useMe } from '$/features/users/hooks/useMe';

export function ProfileGreeting() {
  const { t } = useTranslation('auth');
  const { data: user } = useMe();

  return (
    <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
      {user === undefined
        ? t('home', { ns: 'common' })
        : t('signedIn.greeting', { name: user.name })}
    </Text>
  );
}
