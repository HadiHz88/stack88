---
title: 'Controllers and services'
description: 'What each file of an API domain is for: the contract, the controller, the service and the mapper.'
section: 'Conventions'
order: 3
---

A request passes through four files, and each has one job. Knowing which is which tells you where a
change goes.

| File              | Its job                                                    | It never                                 |
| ----------------- | ---------------------------------------------------------- | ---------------------------------------- |
| `*.contract.ts`   | the method, path, input and response, shared with the apps | contains logic                           |
| `*.controller.ts` | connects the endpoint to a service                         | touches the database or decides anything |
| `*.service.ts`    | the rules and the queries                                  | knows about HTTP requests or cookies     |
| `*.mapper.ts`     | turns a row into the response                              | reads anything itself                    |

## A controller is one line per route

```ts title="apps/api/src/api/users/users.controller.ts"
@Endpoint(usersContract.updateMe, {
  summary: "Update the signed-in user's profile",
  response: 'The updated user.',
})
async updateMe(
  @Session() session: AuthSession,
  @Body({ schema: usersContract.updateMe.body }) body: UpdateProfile,
) {
  return toUser(await this.usersService.update(session.user.id, body));
}
```

The method, path and status come from the contract, and so does the check on the returned type. The
body is validated before the method runs. All that is left is who is asking, which service answers,
and which mapper shapes the result.

An `if` in a controller usually belongs in the service, where a test reaches it without a request.

## A service holds the rules

```ts title="apps/api/src/api/users/users.service.ts"
async update(userId: string, patch: UserRecordPatch): Promise<UserRecord> {
  const [updated] = await this.db
    .update(users)
    .set(patch)
    .where(eq(users.id, userId))
    .returning();

  if (updated === undefined) {
    throw new NotFoundException();
  }

  await this.sessions.refresh(updated);

  return updated;
}
```

It takes plain values, returns a row, and throws a Nest exception when it has to refuse.
[Error handling](/docs/error-handling/) covers what the client receives.

There is no repository layer. Drizzle is already a typed description of the query, and a class
around it would repeat each method. If two services come to share a complex query, move that query to
a function.

## A mapper decides what leaves

A row holds more than a client should see. The mapper names each field that goes out, and parses the
result with the shared schema:

```ts title="apps/api/src/api/users/users.mapper.ts"
export function toUser(user: SessionUser): User {
  return userSchema.parse({
    id: user.id,
    email: user.email,
    // …
  });
}
```

A column you add tomorrow stays private until someone adds it here.

## Growing a domain

A domain starts as a flat folder. When a second use case brings its own controller, each use case
gets a folder beside the files they share, still under one Nest module:

```tree
apps/api/src/api/users/
  users.module.ts
  users.controller.ts
  users.service.ts
  users.mapper.ts
  account/              changing an email, deleting an account
  admin/                roles and bans
  images/               the profile picture
```

A domain never imports another. What two of them need moves down to `core/`, or they meet in the
[database schema](/docs/feature-anatomy/#two-domains-one-relation). `pnpm depcruise` fails when that
is broken, and when a controller imports the database.

To start a domain, run [the generator](/docs/generators/). It writes these files for you.
