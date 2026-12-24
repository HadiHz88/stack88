---
title: 'Sessions in your code'
description: 'Who is signed in: in an API route, on a page of the web app, and in the mobile app.'
section: 'Authentication'
order: 5
---

Whatever way someone signed in, your code sees the same session. It never needs to know about
passwords or passkeys, or import the auth library.

## In the API

Every route needs a session unless you say otherwise. `@Session()` hands it to the handler:

```ts title="apps/api/src/api/users/users.controller.ts"
@Endpoint(usersContract.me, {
  summary: 'The signed-in user',
  response: 'The session user.',
})
me(@Session() session: AuthSession) {
  return toUser(session.user);
}
```

The decorators come from `core/auth`:

```ts
import { AllowAnonymous, Roles, Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
```

- **`@AllowAnonymous()`** opens a route to everyone.
- **`@Roles([ADMIN_ROLE])`** limits it to a role. See [Users and roles](/docs/users-and-roles/).

Take the user's id from the session, never from the body or the address. Anyone can send another
person's id.

## In the web app

A page under `routes/_app/` already requires a session, and sends everyone else to sign in and then
back. Inside it, `useSession()` always returns one:

```ts
const { user } = useSession();
```

It belongs to `features/auth`, and a feature does not import another. A route has the session in its
context, and passes what a feature needs as a prop:

```tsx
const { session } = Route.useRouteContext();
```

If a session ends while the page is open, the next request that fails with a `401` clears what was
loaded and shows the sign-in page.

## In the mobile and desktop apps

| App     | Where the session is         | How it is sent                |
| ------- | ---------------------------- | ----------------------------- |
| Web     | a cookie scripts cannot read | by the browser                |
| Desktop | a token                      | in the `Authorization` header |
| Mobile  | the device's secure store    | by the auth client            |

Each app's `lib/` takes care of it. Call an endpoint through the shared client, and the session goes
with it.

## How long it lasts

A session lasts seven days and is extended as it is used, at most once a day, so only someone who
stays away for a week signs in again. These are better-auth's defaults. To change them, add
`expiresIn` and `updateAge`, in seconds, to `session` in `better-auth.options.ts`.

People see their open sessions in **Settings › Security** and can end them. Changing a
password after forgetting it ends all of them, and so does a ban.

## When your code changes a user

A session can hold a cached copy of its user. Code that writes to `users` must refresh that copy or
end the sessions, or an old role stays in force.
[Users and roles](/docs/users-and-roles/#changes-take-effect-at-once) has the two calls.
