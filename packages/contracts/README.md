# @monostack-kit/contracts

Typed REST endpoint contracts and shared HTTP client built over `@monostack-kit/schemas` and Zod 4.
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
  `@monostack-kit/contracts/client` and call `callEndpoint(usersContract.me)` to infer the method,
  path, inputs, and parsed response type from the same object.

`ApiError` carries the envelope the API sends. Branch on `errorCode` (stable, from `ERROR_CODES`)
and show `message` as is: the API writes it in the `Accept-Language` the client sent, which
`createApiClient` sets from `getLocale`. Never match on `message`. Copy the API cannot send, such
as network failures, stays in the app's own catalog.
