import { useState } from 'react';

import { NavBar, navBarItemVariants } from '@stack88/ui';
import { FolderIcon, GearIcon, UsersIcon } from '@stack88/ui/icons';

const PAGES = [
  { name: 'Projects', Icon: FolderIcon },
  { name: 'Members', Icon: UsersIcon },
  { name: 'Settings', Icon: GearIcon },
];

export function NavBarExample() {
  const [current, setCurrent] = useState('Projects');

  return (
    <NavBar className="flex-wrap" label="Workspace">
      {PAGES.map(({ name, Icon }) => (
        <a
          aria-current={name === current ? 'page' : undefined}
          className={navBarItemVariants()}
          href="#usage"
          key={name}
          onClick={(event) => {
            event.preventDefault();
            setCurrent(name);
          }}
        >
          <Icon aria-hidden="true" />
          {name}
        </a>
      ))}
    </NavBar>
  );
}
