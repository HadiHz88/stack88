---
title: 'Menu'
description: 'A list of actions or choices that opens from a button.'
section: 'Actions'
order: 2
component:
  folder: menu
  baseUi: menu
  types:
    [
      MenuContentProps,
      MenuItemProps,
      MenuLinkItemProps,
      MenuRadioGroupProps,
      MenuRadioItemProps,
      MenuCheckboxItemProps,
    ]
---

## Usage

```tsx
import { Button, Menu, MenuContent, MenuItem, MenuTrigger } from '@stack88/ui';

<Menu>
  <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
  <MenuContent>
    <MenuItem onClick={rename}>Rename</MenuItem>
    <MenuItem onClick={remove} tone="danger">
      Remove
    </MenuItem>
  </MenuContent>
</Menu>;
```

`render` says which element the trigger is, so it can be any button. `MenuContent` opens under it,
aligned to its end, and moves when there is no room. Change that with `align` and `side`.

## The kinds of items

| Item               | For                                                    |
| ------------------ | ------------------------------------------------------ |
| `MenuItem`         | an action                                              |
| `MenuLinkItem`     | another page: pass your router's link through `render` |
| `MenuRadioItem`    | one choice of several, inside a `MenuRadioGroup`       |
| `MenuCheckboxItem` | something to turn on or off                            |

Put a `MenuGroupLabel` inside a `MenuGroup`, so it is read out as the name of its items.

## When to use it

Use it for actions that are needed now and then. Keep the one people need most outside, as a
[button](/ui/button/), and put anything that deletes last, after a `MenuSeparator`.

To choose a value in a form, use a [select field](/ui/select-field/). It has a label and an error, and a
menu does not.
