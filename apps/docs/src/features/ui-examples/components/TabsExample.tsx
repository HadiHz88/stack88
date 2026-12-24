import { useState } from 'react';

import { Tab, Tabs, TabsList, TabsPanel } from '@stack88/ui';

const PANELS = {
  Overview: 'Three people changed this project this week.',
  Members: 'Ada, Grace and Alan can edit.',
  Billing: 'The next invoice is due in January.',
};

export function TabsExample() {
  const [tab, setTab] = useState('Overview');

  return (
    <Tabs className="min-w-0" onValueChange={setTab} value={tab}>
      <TabsList activateOnFocus aria-label="Project sections">
        {Object.keys(PANELS).map((name) => (
          <Tab key={name} value={name}>
            {name}
          </Tab>
        ))}
        <Tab disabled value="Exports">
          Exports
        </Tab>
      </TabsList>
      {Object.entries(PANELS).map(([name, text]) => (
        <TabsPanel className="pt-4 text-muted" key={name} value={name}>
          {text}
        </TabsPanel>
      ))}
    </Tabs>
  );
}
