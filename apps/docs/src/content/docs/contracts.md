---
title: 'Shared contracts'
description: 'One Zod schema validates the API, documents it, and types every client that calls it.'
section: 'Fundamentals'
order: 1
lesson: contracts
---

An endpoint is described once, in `packages/`, and every app reads that description. Change the
shape of the data and every app that disagrees stops compiling, before anything ships.

## The schema

`packages/schemas` holds Zod 4 schemas. Their bounds come from a sibling constants file, so a form
and the API reject the same input for the same reason.

```ts title="packages/schemas/src/user.schema.ts"
export const userSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string().min(USER_NAME_MIN_LENGTH).max(USER_NAME_MAX_LENGTH),
  image: z.url().nullish(),
  role: z.string().nullish(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
```

## The contract

`packages/contracts` pairs a method and a path with the schemas for its inputs and its response:

```ts title="packages/contracts/src/users.contract.ts"
export const usersContract = {
  me: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me',
    response: userSchema,
  }),
} as const;
```

## The API

`@Endpoint` serves a contract. The method, the path, the version and the status code come from it,
and its response schema documents the endpoint in OpenAPI:

```ts title="apps/api/src/api/users/users.controller.ts"
@Endpoint(usersContract.me, {
  summary: 'The signed-in user',
  response: 'The session user.',
})
me(@Session() session: AuthSession) {
  return toUser(session.user);
}
```

The handler has no return type because the contract already sets one: leave a field out or change
its type, and the API stops compiling. An extra field does compile, and `toUser` is what drops it, by
parsing the record with `userSchema`. The path is complete, so the class takes a bare
`@Controller()`, and a lint rule rejects a prefix there.

Request schemas go on the parameter, where the global validation pipe checks them.
`@Body({ schema: usersContract.updateMe.body })` both validates the request and documents it, so
there is no second declaration to drift.

A `POST` answers `201` and every other method `200`. A contract that needs another status sets it
with `status`.

## The clients

The web and mobile apps call the same contract through one client from
`@stack88/contracts/client`. The method, the path, the inputs and the parsed response type all come
from the contract:

```ts title="apps/web/src/features/users/api/users.api.ts"
export function getMe(signal?: AbortSignal): Promise<User> {
  return callEndpoint(usersContract.me, { signal });
}
```

## Errors

A failed call throws `ApiError`, which carries the API's error envelope. Branch on `errorCode`,
which is stable, and show `message`: the API writes it in the language the client sent in
`Accept-Language`. Never match on the message text.

When the API could not be reached, or answered with something that is not its envelope, the
message is the client's own English and `sentByApi` is false. Show your own translated copy then,
as `apiErrorMessage(error, fallback)` does in the web app.

[Internationalization](/docs/internationalization/#follow-one-error-code) follows one error code from
the API to the screen.

## Add an endpoint

`pnpm kit generate api-domain` writes the schema, the contract and the Nest module together. See
[Code generators](/docs/generators/), and the
[contracts README](https://github.com/HadiHz88/stack88/blob/master/packages/contracts/README.md)
for the full descriptor format.
