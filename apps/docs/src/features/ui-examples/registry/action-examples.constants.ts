export const ACTION_EXAMPLES = {
  button: {
    page: 'ui/button',
    isLead: true,
    title: 'Button',
    file: 'ButtonExample.tsx',
    description: 'The five looks, and a button that is working.',
  },
  buttonSizes: {
    page: 'ui/button',
    title: 'Sizes and icons',
    file: 'ButtonSizesExample.tsx',
    description:
      'An icon goes beside the text. A button with only an icon needs an aria-label, since it has nothing else to read out.',
  },
  buttonLoading: {
    page: 'ui/button',
    title: 'While it works',
    file: 'ButtonLoadingExample.tsx',
    description:
      'Press it. It turns itself off until the work is done, so nobody sends the form twice.',
  },
  menu: {
    page: 'ui/menu',
    isLead: true,
    title: 'Menu',
    file: 'MenuExample.tsx',
    description: 'Open it with a click or the down arrow, and type a letter to jump to an item.',
  },
  menuCheckbox: {
    page: 'ui/menu',
    title: 'Several choices',
    file: 'MenuCheckboxExample.tsx',
    description: 'Checkbox items keep the menu open, so people can change more than one.',
  },
  icons: {
    page: 'ui/icons',
    isLead: true,
    title: 'Icons',
    file: 'IconsExample.tsx',
    description: 'The same three icons in four weights.',
  },
} as const;
