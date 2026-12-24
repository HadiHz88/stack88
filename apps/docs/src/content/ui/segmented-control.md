---
title: 'Segmented control'
description: 'Switches between two to four short options, all in view.'
section: 'Forms'
order: 12
component:
  folder: segmented-control
  baseUi: toggle-group
  types: [SegmentedControlProps, SegmentedControlItemProps]
---

## Usage

```tsx
import { SegmentedControl, SegmentedControlItem } from '@stack88/ui';

<SegmentedControl aria-label="Range" onValueChange={setRange} value={range}>
  <SegmentedControlItem value="day">Day</SegmentedControlItem>
  <SegmentedControlItem value="week">Week</SegmentedControlItem>
</SegmentedControl>;
```

`value` can be `null` while nothing is chosen yet. After that, one segment is always selected.

The type of `value` carries through: with a list declared `as const`, `onValueChange` gives you one
of its values and not any string.

## When to use it

Use it to change how something is shown: a range, a layout, a theme. It takes effect at once.

- When each option opens other content, use tabs.
- When the labels are long or there are more than four, use a [select field](/ui/select-field/). The
  control does not wrap, so check it on a phone and in your longest language.
