---
title: 'Tabs'
description: 'Shows one part of a page at a time, with the others one click away.'
section: 'Navigation'
order: 2
component:
  folder: tabs
  baseUi: tabs
  types: [TabsProps, TabsListProps, TabProps, TabsPanelProps]
---

## Usage

```tsx
import { Tab, Tabs, TabsList, TabsPanel } from '@stack88/ui';

<Tabs onValueChange={setTab} value={tab}>
  <TabsList activateOnFocus aria-label="Project sections">
    <Tab value="overview">Overview</Tab>
    <Tab value="members">Members</Tab>
  </TabsList>
  <TabsPanel value="overview">…</TabsPanel>
  <TabsPanel value="members">…</TabsPanel>
</Tabs>;
```

Each `Tab` opens the `TabsPanel` with the same `value`. With `activateOnFocus`, the arrow keys open a tab
as they reach it. Leave it out when opening one loads data.

A row too long for the screen scrolls sideways.

## Keep the tab in the address

Read `value` from the address and change it there, so a link or a reload opens the same tab. See
[Where state lives](/docs/where-state-lives/).

## When to use it

Use it for parts of the same thing that people look at one at a time. If they need to compare them,
show both. If the parts are steps, use a page for each.

To change how one thing is shown, use a [segmented control](/ui/segmented-control/).
