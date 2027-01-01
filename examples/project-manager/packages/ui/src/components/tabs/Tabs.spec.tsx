import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Tab } from './Tab.js';
import { Tabs } from './Tabs.js';
import { TabsList } from './TabsList.js';
import { TabsPanel } from './TabsPanel.js';

function AccountTabs() {
  const [tab, setTab] = useState('profile');

  return (
    <Tabs onValueChange={setTab} value={tab}>
      <TabsList activateOnFocus aria-label="Account">
        <Tab value="profile">Profile</Tab>
        <Tab value="security">Security</Tab>
      </TabsList>
      <TabsPanel keepMounted value="profile">
        <input aria-label="Name" />
      </TabsPanel>
      <TabsPanel keepMounted value="security">
        Sessions
      </TabsPanel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('moves between tabs with the arrow keys and names each panel after its tab', async () => {
    const user = userEvent.setup();
    render(<AccountTabs />);

    expect(screen.getByRole('tablist', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('tabpanel', { name: 'Profile' })).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'Profile' }));
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Security' })).toHaveTextContent('Sessions');
  });

  it('keeps what was typed in a mounted panel', async () => {
    const user = userEvent.setup();
    render(<AccountTabs />);

    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.click(screen.getByRole('tab', { name: 'Profile' }));

    expect(screen.getByLabelText('Name')).toHaveValue('Ada');
  });

  it('never submits a form around it', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<() => void>();
    render(
      <form onSubmit={onSubmit}>
        <AccountTabs />
      </form>,
    );

    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.keyboard('{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
