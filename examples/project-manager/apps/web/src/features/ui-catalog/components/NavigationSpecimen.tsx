import { useState } from 'react';

import {
  BreadcrumbItem,
  breadcrumbLinkVariants,
  Breadcrumbs,
  Card,
  NavBar,
  navBarItemVariants,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  Text,
} from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import {
  NAVIGATION_PAGES,
  NAVIGATION_TRAIL,
} from '$/features/ui-catalog/model/ui-catalog.constants';

type Page = (typeof NAVIGATION_PAGES)[number];

export function NavigationSpecimen() {
  const [page, setPage] = useState<Page>('Overview');
  const [tab, setTab] = useState<Page>('Overview');

  return (
    <Card>
      <SpecimenRow label="nav bar">
        <NavBar className="flex-wrap" label="Workspace">
          {NAVIGATION_PAGES.map((name) => (
            <a
              aria-current={name === page ? 'page' : undefined}
              className={navBarItemVariants()}
              href="#navigation"
              key={name}
              onClick={(event) => {
                event.preventDefault();
                setPage(name);
              }}
            >
              {name}
            </a>
          ))}
        </NavBar>
      </SpecimenRow>
      <SpecimenRow label="breadcrumbs">
        <Breadcrumbs className="min-w-0" label="Breadcrumb">
          {NAVIGATION_TRAIL.map((name) => (
            <BreadcrumbItem key={name}>
              <a className={breadcrumbLinkVariants()} href="#navigation">
                {name}
              </a>
            </BreadcrumbItem>
          ))}
          <BreadcrumbItem current>Edit project</BreadcrumbItem>
        </Breadcrumbs>
      </SpecimenRow>
      <SpecimenRow label="tabs">
        <Tabs className="w-full min-w-0" onValueChange={setTab} value={tab}>
          <TabsList activateOnFocus aria-label="Workspace sections">
            {NAVIGATION_PAGES.map((name) => (
              <Tab key={name} value={name}>
                {name}
              </Tab>
            ))}
            <Tab disabled value="Export">
              Export
            </Tab>
          </TabsList>
          {NAVIGATION_PAGES.map((name) => (
            <TabsPanel className="pt-4" key={name} value={name}>
              <Text tone="muted" variant="body">
                {name}
              </Text>
            </TabsPanel>
          ))}
        </Tabs>
      </SpecimenRow>
    </Card>
  );
}
