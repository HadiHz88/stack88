# @project-manager/contracts

Typed REST endpoint contracts and shared HTTP client built over `@project-manager/schemas` and Zod 4.
Each contract binds an HTTP method, path pattern, and Standard Schema definitions (`params`, `query`,
`body`, `response`) in one place.

## Usage

Define an endpoint with `defineEndpoint`:

```ts
export const usersContract = {
  me: defineEndpoint({
    method: 'GET',
    path: '/v1/users/me',
    response: userSchema,
  }),
} as const;
```

- **`apps/api`** serves the endpoint with `@Endpoint(usersContract.me, { summary, response })`,
  which takes the method, path, version, status and response schema from the contract, and passes
  `contract.body` / `contract.query` / `contract.params` to NestJS 12's parameter decorators
  (`@Body({ schema: ... })`).
- **`apps/web` and `apps/mobile`** import `createApiClient` and `ApiError` from
  `@project-manager/contracts/client` and call `callEndpoint(usersContract.me)` to infer the method,
  path, inputs, and parsed response type from the same object. The options argument is required
  once the endpoint declares a `body`, `params` or a `query` field with no default
  (`callEndpoint(usersContract.ban, { body })`).

A `POST` answers `201` and every other method `200`. An endpoint that answers something else sets the
optional `status`, as `usersContract.ban` does: it is a `POST` that creates nothing, so `status: 200`.

A query value is a string, a number or a boolean. Anything else throws before the request is sent,
since leaving it out of the URL would return unfiltered results. Sending a list as repeated keys
(`role=admin&role=user`) is the upgrade path, once a filter takes several values.

`createApiClient` takes `getHeaders`, which may return a promise (mobile reads its session cookie
from SecureStore there), and `timeoutMs`, 30 seconds by default.

`ApiError` carries the envelope the API sends. Branch on `errorCode` (stable, from `ERROR_CODES`)
and show `message` when `sentByApi` is true: the API wrote it in the `Accept-Language` the client
sent, which `createApiClient` sets from `getLocale`. Never match on `message`. When `sentByApi` is
false the message is the client's own English, for a network failure, a timeout or an answer it
could not read: show copy from the app's own catalog instead. `requestId` finds the call in the API's logs.

A call that never reached the API has `status` 0: `error` is `Timeout` when it outlasted
`timeoutMs` and `NetworkError` otherwise. A call stopped through its own `signal` rejects with that
abort, not with an `ApiError`, so a cancelled request is not reported as a failure.
