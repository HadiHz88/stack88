---
title: 'Users and roles'
description: 'Create the first admin, limit a route or a page to admins, ban someone, and let people change their email or delete their account.'
section: 'Security'
order: 3
---

Every account is a plain user or an admin. Admins get a screen at `/admin` that lists everyone,
with search, a role filter, and actions on one person or many: change the role, ban, unban.

## The first admin

Only an admin can make another one, so the first comes from a command. Sign up through the web app,
then run this from the root, with your project's name and your email:

```sh
pnpm --filter @my-app/api db:make-admin you@example.com
```

It needs the API to have been built or started once, which signing up already took care of. In
production, [run it from the image](/docs/deploying/#7-create-the-first-admin).

Sign out and back in. The Admin link appears in the header.

## Protect a route

In the API every route needs a session unless it says otherwise. Add the role on a controller or on
one handler:

```ts title="apps/api/src/api/users/admin/users-admin.controller.ts"
@Controller()
@Roles([ADMIN_ROLE])
export class UsersAdminController {
```

`@AllowAnonymous()` opens a route to everyone, and `@Session()` hands you the person signed in. All
three come from `core/auth`, so your code never imports the auth library.

In the web app, guard the page before it loads:

```tsx title="apps/web/src/routes/_app/admin.tsx"
beforeLoad: ({ context }) => {
  if (context.session.user.role !== ADMIN_ROLE) {
    throw new ForbiddenError();
  }
},
```

They see the [not-authorized page](/docs/page-states/#not-authorized). That only explains the
refusal: the API is what refuses the request.

## Changes take effect at once

With Redis, sessions are cached together with a copy of the user. Change a role in the database
alone and the cached copy keeps the old one until the session ends. The users module handles it:

- **A new role, name or photo** is written to that person's cached sessions too.
- **A ban** ends their sessions on every device, and signing in again is refused.

If you write to `users` from your own code, do the same with `AuthSessionsService`:

```ts
await this.sessions.refresh(user); // the user changed
await this.sessions.revoke(user.id); // sign them out everywhere
```

Admins cannot ban themselves or drop their own role, so the last admin cannot lock everyone out by
accident.

## Change an email or delete an account

People do both themselves in **Settings › Profile**. Being signed in is not enough: they enter their
password again, or a code sent to their current address when the account has no password. With two-step
verification on, they also enter a code from their app.

**A new email** is confirmed before it counts. A code goes to the new address, and the account keeps the
old one until that code is entered. The old address then gets a notice, and password reset links
already sent to it stop working. If the address belongs to another account, the page says the same thing
and no email goes out, so nobody can use it to find out who has an account.

**Deleting an account** happens at once and cannot be undone. It ends every session and removes the
profile, the photo, the sign-in methods and everything that belongs to the person. The only admin has to
make someone else an admin first.

When you add a table that points at a user, decide what deletion does to its rows:

```ts title="apps/api/src/database/schema/projects.ts"
ownerId: uuid()
  .notNull()
  .references(() => users.id, { onDelete: 'cascade' }),
```

`cascade` deletes them with the account. For records you have to keep, such as invoices, make the
column nullable and use `set null`.

These codes and notices need a [real email provider](/docs/email/#send-real-email) in production. The
screens are in the web and desktop apps; the mobile app does not have them yet, and
[Apple](https://developer.apple.com/support/offering-account-deletion-in-your-app/) asks for account
deletion in apps that let people sign up.

## Who owns what

The `users` table belongs to `api/users`: profile, role and ban. better-auth has the rest,
such as sign-in methods, passwords and sessions, and its own routes for changing a user are switched
off. There is one way to change a user, and replacing the auth library would leave the users
module, its contract and the admin screen as they are.

One consequence to know when you add a profile field: `GET /v1/users/me` answers from the session,
which holds only the fields in `SessionUser`. A new column does not appear there by itself. Read it
from the database in your endpoint, or declare it to better-auth as an additional field.

## More roles

`USER_ROLES` in `packages/schemas` is the list, and the API validates against it. The admin screen
is written for two roles: its button switches between them, so a third role needs that button and the
filter reworked. For permissions finer than a role, check them in the service, next to the data they
protect.

These roles cover the whole app. For owners and members of a team, see [Teams](/docs/teams/).
