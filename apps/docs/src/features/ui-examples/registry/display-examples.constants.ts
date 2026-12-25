export const DISPLAY_EXAMPLES = {
  text: {
    page: 'ui/text-and-links',
    isLead: true,
    title: 'Text',
    file: 'TextExample.tsx',
    description: 'Each line says what it is for, and gets its look from that.',
  },
  textTone: {
    page: 'ui/text-and-links',
    title: 'Tone',
    file: 'TextToneExample.tsx',
    description: 'A tone is a role, so it changes with the theme.',
  },
  link: {
    page: 'ui/text-and-links',
    title: 'In a sentence, or alone',
    file: 'LinkExample.tsx',
    description: 'One inside a sentence, and one on its own.',
  },
  avatar: {
    page: 'ui/avatar',
    isLead: true,
    title: 'Avatar',
    file: 'AvatarExample.tsx',
    description:
      'Four sizes. Without a photo, or when it does not load, the initials take its place.',
  },
  badge: {
    page: 'ui/badge',
    isLead: true,
    title: 'Badge',
    file: 'BadgeExample.tsx',
    description: 'Five colours, and an icon where it helps.',
  },
  callout: {
    page: 'ui/callout',
    isLead: true,
    title: 'Callout',
    file: 'CalloutExample.tsx',
    description: 'Each kind has its own icon, so the colour is never the only sign.',
  },
  calloutAlert: {
    page: 'ui/callout',
    title: 'When it appears later',
    file: 'CalloutAlertExample.tsx',
    description:
      'Press the button. A danger callout is read out by screen readers as soon as it appears.',
  },
  card: {
    page: 'ui/card',
    isLead: true,
    title: 'Card',
    file: 'CardExample.tsx',
    description: 'A title, some text and an action.',
  },
  cardPadding: {
    page: 'ui/card',
    title: 'Padding, and a list',
    file: 'CardPaddingExample.tsx',
    description:
      'Without padding, rows reach the edges. The second card is a real list, through render.',
  },
  separator: {
    page: 'ui/separator',
    isLead: true,
    title: 'Separator',
    file: 'SeparatorExample.tsx',
    description: 'A line with a word in it, a plain one, and a vertical one.',
  },
  spinner: {
    page: 'ui/spinner',
    isLead: true,
    title: 'Spinner',
    file: 'SpinnerExample.tsx',
    description: 'Three sizes. The last one has a label for screen readers.',
  },
} as const;
