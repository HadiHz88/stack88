---
title: 'Users and roles'
description: 'Create the first admin, limit a route or a page to admins, and ban someone so it takes effect.'
section: 'Guides'
order: 25
---

Every account is a plain user or an admin. Admins get a screen at `/admin` that lists everyone,
with search, a role filter, and actions on one person or many: change the role, ban, unban.

## The first admin

Only an admin can make another one, so the first is set in the database. Sign up through the web
app, then run this from the root while the services are up, with your project's name and your email:

```sh
docker compose exec postgres psql -U postgres -d my_app_db \
  -c "UPDATE users SET role = 'admin' WHERE email = 'you@example.com';"
```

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
    throw redirect({ to: '/', replace: true });
  }
},
```

That only saves someone a page of errors. The API is what refuses the request.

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

## Who owns what

The `users` table belongs to `api/users`: profile, role and ban. better-auth keeps identity only,
meaning sign-in methods, passwords and sessions, and its own routes for changing a user are switched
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
