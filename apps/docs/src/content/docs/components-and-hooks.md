---
title: 'Components and hooks'
description: 'One hook per use case holds the logic, and the component only draws what it returns.'
section: 'Conventions'
order: 1
---

A component decides what is on the screen. A hook decides what happens. Each thing a person can do,
such as signing in or renaming their profile, gets one hook, and the component that shows it stays
free of business logic.

## The hook does the work

This is the sign-in hook of the web app, shortened:

```ts title="apps/web/src/features/auth/hooks/useSignIn.ts"
export function useSignIn(redirect: string | undefined) {
  const locale = useLocale();
  const completeSignIn = useCompleteSignIn(redirect);
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignInInput) => {
      /* … */
    },
    onSuccess: (data) => completeSignIn(data),
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {/* … */},
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
```

It owns the form, the validation, the request, what follows a success and the message after a
failure. It returns only what the screen needs.

## The component draws it

```tsx title="apps/web/src/features/auth/components/SignInForm.tsx"
export function SignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useSignIn(redirect);

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('email')}
        error={fieldErrors.email}
        label={t('fields.email')}
        type="email"
      />
      {/* … */}
      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      <Button loading={isPending} type="submit">
        {t('signIn.submit')}
      </Button>
    </form>
  );
}
```

You can redesign this form without reading how signing in works, and change how signing in works
without touching the layout.

## What goes where

| In the component                | In the hook                                         |
| ------------------------------- | --------------------------------------------------- |
| markup, layout and classes      | queries and mutations                               |
| which part to show, from a flag | the rule that sets the flag                         |
| translated labels               | the form, its schema and its default values         |
| passing an event to a function  | what the event does, and where the person goes next |

Some logic belongs in neither. A calculation that needs no React goes in a pure function in
`utils/`, where a test can call it directly. A rule every client must respect goes in
`packages/schemas` or the API.

## One hook per use case

Name a hook after what the person does: `useChangePassword`, `usePostRemoval`, `useProfileImageUpload`.
A single `useUser` that loads, edits, bans and deletes grows until every screen depends on all of it.

- One hook per file, in the `hooks/` folder of its feature.
- A hook may use a smaller one. Every way of signing in ends in `useCompleteSignIn`.
- The component that needs a hook calls it, rather than a parent that passes the result down through
  several layers.
- A hook two features need moves to `shared/hooks/`. A feature never imports another.

## When a hook is too much

A component that only shows one query can call it directly. In the
[posts example](/docs/feature-anatomy/), `PostArticle` reads a post in one line:

```ts
const { data: post, isPending, error } = useQuery(postQueryOptions(slug));
```

State that is only about the display, such as whether a panel is open, can stay in the component too.
Once there is a decision to make or a request to send, give it a hook.

Components in `packages/ui` go further and [hold no data at all](/ui/).

## In the mobile app

The same split applies. `AuthScreen` draws, and `useAuthForm` holds the fields, the request and the
error. The mobile app has fewer libraries, so its hooks use plain React state instead of React Hook
Form and TanStack Query. A screen is a component too, so it follows the same rule.

No tool checks this split. A file that mixes the two still passes
[the quality gate](/docs/quality-gate/), so look for it when you review.
