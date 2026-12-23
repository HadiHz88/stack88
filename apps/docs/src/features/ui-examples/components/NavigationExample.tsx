import { useState } from 'react';

import {
  BreadcrumbItem,
  breadcrumbLinkVariants,
  Breadcrumbs,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
} from '@stack88/ui';

const PANELS = {
  Overview: 'Three people changed this project this week.',
  Members: 'Ada, Grace and Alan can edit.',
  Billing: 'The next invoice is due in January.',
};

export function NavigationExample() {
  const [tab, setTab] = useState('Overview');

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs className="min-w-0" label="Breadcrumb">
        <BreadcrumbItem>
          <a className={breadcrumbLinkVariants()} href="#navigation">
            Projects
          </a>
        </BreadcrumbItem>
        <BreadcrumbItem current>Atlas</BreadcrumbItem>
      </Breadcrumbs>
      <Tabs className="min-w-0" onValueChange={setTab} value={tab}>
        <TabsList activateOnFocus aria-label="Project sections">
          {Object.keys(PANELS).map((name) => (
            <Tab key={name} value={name}>
              {name}
            </Tab>
          ))}
        </TabsList>
        {Object.entries(PANELS).map(([name, text]) => (
          <TabsPanel className="pt-4 text-muted" key={name} value={name}>
            {text}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}
