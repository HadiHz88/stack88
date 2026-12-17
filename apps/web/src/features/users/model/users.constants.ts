import {
  MANAGED_USER_DEFAULT_SORT,
  USER_IMAGE_CONTENT_TYPES,
  USER_IMAGE_MAX_BYTES,
} from '@stack88/schemas';

export const USERS_QUERY_KEYS = {
  ME: ['users', 'me'] as const,
  LIST: ['users', 'list'] as const,
} as const;

export const ADMIN_USERS_DEFAULT_SORT = MANAGED_USER_DEFAULT_SORT;

export const ADMIN_CONFIRMATION_COPY = {
  ban: {
    title: 'admin.confirm.banTitle',
    body: 'admin.confirm.banBody',
    confirm: 'admin.confirm.banConfirm',
    tone: 'danger',
  },
  makeAdmin: {
    title: 'admin.confirm.makeAdminTitle',
    body: 'admin.confirm.makeAdminBody',
    confirm: 'admin.confirm.makeAdminConfirm',
    tone: 'default',
  },
  removeAdmin: {
    title: 'admin.confirm.removeAdminTitle',
    body: 'admin.confirm.removeAdminBody',
    confirm: 'admin.confirm.removeAdminConfirm',
    tone: 'danger',
  },
} as const;

export const USER_IMAGE_ACCEPT = USER_IMAGE_CONTENT_TYPES.join(',');

export const USER_IMAGE_MAX_MEGABYTES = USER_IMAGE_MAX_BYTES / (1024 * 1024);

// Stricter than the API's minimum of one: a single letter is more likely a slip than a name.
export const PROFILE_NAME_MIN_LENGTH = 2;

export const PROFILE_VALIDATION_KEYS = {
  NAME_MIN: 'profile.nameMin',
  NAME_MAX: 'profile.nameMax',
} as const;
