import { Text } from '@stack88/ui';
import { BellIcon, HeartIcon, UserIcon, type IconWeight } from '@stack88/ui/icons';

const WEIGHTS: IconWeight[] = ['regular', 'bold', 'fill', 'duotone'];

export function IconsExample() {
  return (
    <ul className="flex flex-wrap gap-x-10 gap-y-6">
      {WEIGHTS.map((weight) => (
        <li className="flex flex-col gap-2" key={weight}>
          <span className="flex gap-3 text-accent">
            <BellIcon aria-hidden="true" className="size-6" weight={weight} />
            <HeartIcon aria-hidden="true" className="size-6" weight={weight} />
            <UserIcon aria-hidden="true" className="size-6" weight={weight} />
          </span>
          <Text tone="muted" variant="small">
            {weight}
          </Text>
        </li>
      ))}
    </ul>
  );
}
