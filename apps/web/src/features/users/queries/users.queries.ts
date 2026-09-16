import { queryOptions } from '@tanstack/react-query';

import { getMe } from '../api/users.api';

export const meQueryOptions = queryOptions({
  queryKey: ['users', 'me'],
  queryFn: ({ signal }) => getMe(signal),
});
