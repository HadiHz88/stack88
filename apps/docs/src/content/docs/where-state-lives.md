---
title: 'Where state lives'
description: 'Server data in the query cache, filters in the URL, fields in the form. How to choose a place for each value.'
section: 'Conventions'
order: 2
---

Most state bugs come from one value kept in two places. In the web app each kind of value has one
home, and the first question that fits decides it:

| Ask                                           | Home                  | Example                              |
| --------------------------------------------- | --------------------- | ------------------------------------ |
| Does the server own it?                       | TanStack Query        | the signed-in user, a list of posts  |
| Should a link or a reload bring it back?      | the URL               | page, sort, search, the open tab     |
| Is it being typed and not sent yet?           | React Hook Form       | the fields of a form                 |
| Can it be worked out from something you have? | nowhere, calculate it | a total, whether a button is enabled |
| Does it matter to one component only?         | `useState`            | an open panel                        |
| Do distant parts of the app share it?         | a Zustand store       | light or dark mode                   |

A store comes last on purpose. The app ships with one, for the theme.

## Server data

A feature describes its queries once, in `queries/`, and everything else uses that description:

```ts title="apps/web/src/features/users/queries/users.queries.ts"
export const meQueryOptions = queryOptions({
  queryKey: USERS_QUERY_KEYS.ME,
  queryFn: ({ signal }) => getMe(signal),
});
```

The route's loader prefetches it and a hook reads it, from the same cache. Never copy a query's
result into `useState` or a store: the copy keeps the old value when the cache gets a new one.

After a change, update or invalidate the query rather than each screen that shows it.

## The URL

Page, sort, search and filters are search parameters. The route validates them, so a component
receives values it can trust:

```tsx title="apps/web/src/routes/_app/posts/index.tsx"
export const Route = createFileRoute('/_app/posts/')({
  validateSearch: postsSearchSchema,
```

The back button, a reload and a shared link then work without more code.
[Data tables](/docs/data-tables/) shows the whole path.

## Values you can calculate

If a value follows from others, work it out while rendering. An effect that sets one state from
another draws the screen twice and is one more thing to keep in step. React Compiler already avoids
repeating the work, so `useMemo` is rarely needed.

## A store

When two distant parts of the app need the same client-only value, add a store: in the feature's
`store/` folder, or in `shared/store/` when several features read it. Components select the part
they use:

```ts
const mode = useThemeStore((state) => state.mode);
```

## In the mobile app

There is no TanStack Query and no store there yet, only React state inside hooks. Data from the
server lives in the hook that loads it, such as `useProfile`. When a second screen needs the same
data, adding TanStack Query is a better next step than passing it around.
