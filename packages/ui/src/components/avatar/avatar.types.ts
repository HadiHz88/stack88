import type { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import type { ComponentProps } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { avatarVariants } from './avatar.styles.js';

export type AvatarProps = Omit<ComponentProps<typeof BaseAvatar.Root>, 'className' | 'children'> &
  VariantProps<typeof avatarVariants> & {
    name: string;
    src?: string | null;
    className?: string;
  };
