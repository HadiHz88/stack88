export const TEXT_FIELD_EXAMPLES = {
  formField: {
    page: 'ui/form-field',
    isLead: true,
    title: 'Form field',
    file: 'FormFieldExample.tsx',
    description: 'Click the label: it puts the cursor in the field.',
  },
  formFieldError: {
    page: 'ui/form-field',
    title: 'With an error',
    file: 'FormFieldErrorExample.tsx',
    description:
      'Press the button with the field empty. The message takes its place under the field, and a screen reader reads it with the label.',
  },
  formFieldAction: {
    page: 'ui/form-field',
    title: 'A button inside, and fields that are off',
    file: 'FormFieldActionExample.tsx',
    description:
      'An action sits at the end of the field, and the text stops before it. Text in a read-only field can still be selected and copied.',
  },
  passwordField: {
    page: 'ui/password-field',
    isLead: true,
    title: 'Password field',
    file: 'PasswordFieldExample.tsx',
    description: 'The eye shows what was typed.',
  },
  passwordFieldForm: {
    page: 'ui/password-field',
    title: 'Choosing a new password',
    file: 'PasswordFieldFormExample.tsx',
    description: 'Say the rule before people type. Submit a short password to see the error.',
  },
  textareaField: {
    page: 'ui/textarea-field',
    isLead: true,
    title: 'Textarea field',
    file: 'TextareaFieldExample.tsx',
    description: 'Drag the corner to make it taller.',
  },
  textareaFieldLimit: {
    page: 'ui/textarea-field',
    title: 'With a limit',
    file: 'TextareaFieldLimitExample.tsx',
    description: 'Type past the limit. The text stays, so people can shorten it themselves.',
  },
  searchInput: {
    page: 'ui/search-input',
    isLead: true,
    title: 'Search input',
    file: 'SearchInputExample.tsx',
    description: 'Type a name. The count follows, and is read out.',
  },
  numberField: {
    page: 'ui/number-field',
    isLead: true,
    title: 'Number field',
    file: 'NumberFieldExample.tsx',
    description:
      'Use the buttons, the arrow keys, or type a number out of range and leave the field.',
  },
  numberFieldFormat: {
    page: 'ui/number-field',
    title: 'Money and percentages',
    file: 'NumberFieldFormatExample.tsx',
    description:
      'The field shows and reads a number the way its language writes it. Your code always gets a plain number.',
  },
  otpField: {
    page: 'ui/otp-field',
    isLead: true,
    title: 'OTP field',
    file: 'OtpFieldExample.tsx',
    description: 'Paste a code, or type one and correct a digit.',
  },
  otpFieldSubmit: {
    page: 'ui/otp-field',
    title: 'Send when complete',
    file: 'OtpFieldSubmitExample.tsx',
    description:
      'With autoSubmit the form sends itself on the last digit. The right code here is 123456, so try another one first.',
  },
} as const;
