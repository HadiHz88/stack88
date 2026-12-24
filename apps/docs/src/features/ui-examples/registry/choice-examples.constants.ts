export const CHOICE_EXAMPLES = {
  selectField: {
    page: 'ui/select-field',
    isLead: true,
    title: 'Select field',
    file: 'SelectFieldExample.tsx',
    description:
      'Open it with a click, Enter or the arrow keys, and type a letter to jump to an option.',
  },
  selectFieldForm: {
    page: 'ui/select-field',
    title: 'In a form',
    file: 'SelectFieldFormExample.tsx',
    description:
      'Give it a name and the form submits the chosen value. Press the button before choosing to see the error.',
  },
  selectFieldStates: {
    page: 'ui/select-field',
    title: 'Options and fields that are off',
    file: 'SelectFieldStatesExample.tsx',
    description:
      'A disabled option stays in the list, so people know it exists. A disabled field does not open. A read-only one opens but keeps its value.',
  },
  comboboxField: {
    page: 'ui/combobox-field',
    isLead: true,
    title: 'Combobox field',
    file: 'ComboboxFieldExample.tsx',
    description: 'Type to filter, pick with Enter, and remove a choice with its cross.',
  },
  comboboxFieldServer: {
    page: 'ui/combobox-field',
    title: 'Options from a server',
    file: 'ComboboxFieldServerExample.tsx',
    description:
      'The field reports what is typed, and you hand it new options. People already chosen stay, even when the new options do not include them.',
  },
  checkbox: {
    page: 'ui/checkbox',
    isLead: true,
    title: 'Checkbox',
    file: 'CheckboxExample.tsx',
    description: 'Click the box or its label.',
  },
  checkboxForm: {
    page: 'ui/checkbox',
    title: 'In a form',
    file: 'CheckboxFormExample.tsx',
    description: 'Press the button without ticking the box to see the error.',
  },
  checkboxGroup: {
    page: 'ui/checkbox',
    title: 'All or some',
    file: 'CheckboxGroupExample.tsx',
    description: 'The first box shows a dash while only some of the others are ticked.',
  },
  switch: {
    page: 'ui/switch',
    isLead: true,
    title: 'Switch',
    file: 'SwitchExample.tsx',
    description: 'It takes effect as soon as it moves.',
  },
  switchSave: {
    page: 'ui/switch',
    title: 'When saving fails',
    file: 'SwitchSaveExample.tsx',
    description:
      'Move the first switch. The save fails on purpose: the switch goes back and says why. The second is off until something else is done.',
  },
  radioGroup: {
    page: 'ui/radio-group',
    isLead: true,
    title: 'Radio group',
    file: 'RadioGroupExample.tsx',
    description: 'The whole card is the target. The arrow keys move between the choices.',
  },
  segmentedControl: {
    page: 'ui/segmented-control',
    isLead: true,
    title: 'Segmented control',
    file: 'SegmentedControlExample.tsx',
    description: 'One segment is always selected, so pressing it again changes nothing.',
  },
  segmentedControlIcons: {
    page: 'ui/segmented-control',
    title: 'Icons only',
    file: 'SegmentedControlIconsExample.tsx',
    description: 'An icon needs an aria-label, since it has no text to read out.',
  },
} as const;
