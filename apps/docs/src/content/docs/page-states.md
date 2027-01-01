---
title: 'Page states'
description: 'What the web app shows while a page loads, when it fails, when it does not exist and when someone may not open it, and how to confirm an action with a toast.'
section: 'Features'
order: 5
---

Every page of the web app already has its loading, error, not-found and not-authorized states, in
English, French and Arabic. `router.factory.ts` sets them once for all routes. Your page only says
which one applies.

| In the route                                     | People see                                  |
| ------------------------------------------------ | ------------------------------------------- |
| a loader that takes longer than 300 ms           | a spinner under the header                  |
| `queryOrNotFound(…)` and the record is not there | "Page not found", with a link home          |
| `throw new ForbiddenError()`                     | "You don't have access to this page"        |
| anything else that throws                        | "Something went wrong", with a retry button |

## Not found

Load a page about one record with `queryOrNotFound`:

```tsx title="apps/web/src/routes/_app/posts/view.$slug.tsx"
loader: ({ context, params }) =>
  queryOrNotFound(context.queryClient, postQueryOptions(params.slug)),
```

An id that is unknown, or malformed, shows the not-found page. Any other failure goes to the error
page, because a server that is down does not mean the record is gone.

The component runs only once the record is there, so it has no loading or error branch:

```tsx
const { data: post } = useSuspenseQuery(postQueryOptions(slug));
```

An address no page matches shows the same message, from `routes/_app/$.tsx`.

## Not authorized

Throw `ForbiddenError` from `beforeLoad` when the role is enough to decide:

```tsx title="apps/web/src/routes/_app/admin.tsx"
beforeLoad: ({ context }) => {
  if (context.session.user.role !== ADMIN_ROLE) {
    throw new ForbiddenError();
  }
},
```

When it depends on the record, throw it from the loader, after loading:

```tsx title="apps/web/src/routes/_app/posts/edit.$slug.tsx"
if (!canEditPost(post, context.session.user)) {
  throw new ForbiddenError();
}
```

A `403` from the API in a loader shows the same page. The guard only explains the refusal. The API
[refuses the request](/docs/users-and-roles/#protect-a-route) whatever the page does.

If someone should not learn that a record exists, have the API answer `404` instead.

## Errors

The error page has a button that loads the page again and, when the API sent one, the id of the
failed request to put in a report. While you develop it also shows the error's message.

A list does not need the whole page to fail. It loads with `prefetchQueryQuietly`, and its card shows
`LoadingCard` or its own message while the rest of the page keeps working, as in
[Data tables](/docs/data-tables/).

## Toasts

A toast confirms something that finished. It is mounted once for the whole app, so call it from any
hook:

```ts
import { toast } from '@stack88/ui';

onSuccess: () => toast.success(t('saved')),
onError: (error) => toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
```

In a form, show a failure [on its field or above the button](/docs/error-handling/#on-the-right-field)
instead, where it stays until it is fixed. [Toaster](/ui/toaster/) lists what a toast can do.

## Change them

The pages are in `apps/web/src/shared/components/`, one `Route…Fallback.tsx` per state, and share the
layout of `PageMessage.tsx`. Their words are under `errors` in `common.json`, in every language.
