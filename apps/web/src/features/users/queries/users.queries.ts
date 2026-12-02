import { queryOptions } from '@tanstack/react-query';

import { getMe } from '$/features/users/api/users.api';
import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';

export const meQueryOptions = queryOptions({
  queryKey: USERS_QUERY_KEYS.ME,
  queryFn: ({ signal }) => getMe(signal),
});
