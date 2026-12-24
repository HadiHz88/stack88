import { useState } from 'react';

import { SegmentedControl, SegmentedControlItem } from '@stack88/ui';
import { DesktopIcon, MoonIcon, SunIcon } from '@stack88/ui/icons';

const THEMES = [
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
  { value: 'system', label: 'Same as the system', Icon: DesktopIcon },
];

export function SegmentedControlIconsExample() {
  const [theme, setTheme] = useState('system');

  return (
    <SegmentedControl aria-label="Theme" onValueChange={setTheme} value={theme}>
      {THEMES.map(({ value, label, Icon }) => (
        <SegmentedControlItem aria-label={label} key={value} value={value}>
          <Icon aria-hidden="true" className="size-4" />
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
