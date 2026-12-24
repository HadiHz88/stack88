import { Avatar } from '@stack88/ui';

// A drawing in place of a photo, so the example loads nothing.
const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#c4b5fd"/><circle cx="32" cy="25" r="11" fill="#5b21b6"/><circle cx="32" cy="62" r="22" fill="#5b21b6"/></svg>',
)}`;

export function AvatarExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Katherine Johnson" size="lg" />
      <Avatar name="Radia Perlman" size="xl" />
      <Avatar name="Joan Clarke" size="xl" src={PHOTO} />
    </div>
  );
}
