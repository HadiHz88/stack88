import { Avatar as BaseAvatar } from '@base-ui/react/avatar';

import { AVATAR_FALLBACK_DELAY_MS } from './avatar.constants.js';
import { avatarVariants } from './avatar.styles.js';
import type { AvatarProps } from './avatar.types.js';
import { initialsOf } from './avatar.utils.js';

export function Avatar({ name, src, size, className, ...props }: AvatarProps) {
  const styles = avatarVariants({ size });

  return (
    <BaseAvatar.Root {...props} className={styles.root({ className })}>
      {src ? <BaseAvatar.Image alt={name} className={styles.image()} src={src} /> : null}
      <BaseAvatar.Fallback delay={src ? AVATAR_FALLBACK_DELAY_MS : 0}>
        <span aria-hidden="true">{initialsOf(name)}</span>
        <span className="sr-only">{name}</span>
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
