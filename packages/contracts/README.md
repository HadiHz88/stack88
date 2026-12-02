# @monostack-kit/contracts

Typed REST endpoint contracts built over `@monostack-kit/schemas` and Zod 4. Each contract binds an HTTP method, path pattern, and Standard Schema definitions (`params`, `query`, `body`, `response`) in one place.

## Usage

Define an endpoint with `defineEndpoint`:

```ts
export const usersContract = {
  me: defineEndpoint({
    method: 'GET',
    path: '/users/me',
    response: userSchema,
  }),
} as const;
```

- **`apps/api`** passes `contract.body` / `contract.query` / `contract.params` to NestJS 12 decorators (`@Body({ schema: ... })`) and `contract.response` to `@ApiOkResponse({ standardSchema: ... })`.
- **`apps/web`** calls `callEndpoint(usersContract.me)` to infer the method, path, inputs, and parsed response type from the same object.
