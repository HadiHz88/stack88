# @stack88/contracts

Typed REST endpoint contracts and shared HTTP client built over `@stack88/schemas` and Zod 4.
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

- **`apps/api`** passes `contract.body` / `contract.query` / `contract.params` to NestJS 12
  decorators (`@Body({ schema: ... })`) and `contract.response` to
  `@ApiOkResponse({ standardSchema: ... })`.
- **`apps/web` and `apps/mobile`** import `createApiClient` and `ApiError` from
  `@stack88/contracts/client` and call `callEndpoint(usersContract.me)` to infer the method,
  path, inputs, and parsed response type from the same object. The options argument is required
  once the endpoint declares a `body` or `params` (`callEndpoint(usersContract.ban, { body })`),
  and a wrapper that adds its own options types them with `CallEndpointArgs<T, Extra>`.

`ApiError` carries the envelope the API sends. Branch on `errorCode` (stable, from `ERROR_CODES`)
and show `message` when `sentByApi` is true: the API wrote it in the `Accept-Language` the client
sent, which `createApiClient` sets from `getLocale`. Never match on `message`. When `sentByApi` is
false the message is the client's own English, for a network failure or an answer it could not
read: show copy from the app's own catalog instead.
