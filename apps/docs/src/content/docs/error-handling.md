---
title: 'Error handling'
description: 'One error shape from the API, stable codes to branch on, and a message people can read in their language.'
section: 'Fundamentals'
order: 2
---

Every failure the API reports has one shape, whether a rule refused the request, a field was
invalid or the code threw:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "errorCode": "VALIDATION_FAILED",
  "message": "Some fields are invalid. Check them and try again.",
  "ctx": {
    "validationErrors": [{ "field": "name", "message": "Use at least 1 character." }]
  }
}
```

`errorCode` is for code and never changes. `message` is for people, already in the language the
client asked for. The schema is `apiErrorSchema` in `packages/schemas`, so the web and mobile apps
read the same shape.

## Refuse a request

Throw a Nest exception. Its status alone is enough for the common cases:

```ts
throw new NotFoundException();
```

That answers `NOT_FOUND` with its translated message. When the client has to tell one failure from
another, give it a code:

```ts title="apps/api/src/api/users/admin/users-admin.service.ts"
throw new BadRequestException(undefined, { errorCode: ERROR_CODES.CANNOT_MODIFY_SELF });
```

The message you pass to an exception never reaches the client, so an internal detail cannot leak
that way.

### Add a code

1. Add it to `ERROR_CODES` in `packages/schemas/src/error.constants.ts`.
2. Add its message under `codes` in `errors.json`, in every language.

Forget the English message and the API stops compiling. Forget another language and a test fails.

## What nobody planned for

An unexpected error is logged with its stack trace and answered as a plain `500`
`INTERNAL_ERROR`. The client sees neither the message nor the trace.

## Invalid input

You write no code for it. The schema on the parameter, `@Body({ schema })`, is checked before the
handler runs, and each problem is listed under `ctx.validationErrors` with its field and a
translated message. Forms check the same limits first, so people rarely meet this answer.

## In the web app

A failed call throws `ApiError`. Show its message through `apiErrorMessage`, with your own words as
the fallback:

```ts
apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }));
```

The fallback covers the failures the API never wrote about: no connection, no answer within 30
seconds, or a proxy's HTML page instead of JSON. Those carry English text meant for logs, and
`error.sentByApi` is false.

To react to one failure, compare the code, never the message:

```ts
if (error instanceof ApiError && error.errorCode === ERROR_CODES.CANNOT_MODIFY_SELF) {
  // …
}
```

### Already handled

- **An expired session.** Any `401` clears the cached data and goes to the sign-in page, which
  returns to where the person was. `lib/query-client.factory.ts` does it once for every query and
  mutation.
- **Retries.** A query is tried once more after a network or server failure, never after a `4xx`,
  which would only fail again.
- **An answer of the wrong shape.** The client parses every response with the contract's schema, so
  a mismatch fails at the call rather than later in a component.

### A record that is not there

Load a page about one record with `queryOrNotFound`, and an unknown or malformed id shows the
not-found page:

```tsx title="apps/web/src/routes/_app/posts/view.$slug.tsx"
loader: ({ context, params }) =>
  queryOrNotFound(context.queryClient, postQueryOptions(params.slug)),
```

Any other failure shows the error page, with a button to try again. The component runs only once the
record is there, so it reads it with `useSuspenseQuery` and has no loading or error branch.

### On the right field

When a code belongs to one input, put the message there rather than above the form:

```ts
form.setError('title', { message: failure.message }, { shouldFocus: true });
```

Read field errors with `useFieldErrors(form)`, not `form.formState.errors`. The React Compiler
caches the second one, and the message never appears.

## The exception: sign-in

Routes under `/api/auth` belong to better-auth and answer in its own format, `{ code, message }`, in
English. The web and mobile apps translate its codes themselves. In the web app, use
`authErrorMessage` for those calls.
