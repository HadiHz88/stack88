# @monostack-kit/infra

The Pulumi workspace. `index.ts` is an empty program (`export {}`) and `Pulumi.yaml` declares the
project name and the `nodejs` runtime — no cloud resources, no providers, no stacks.

```sh
pnpm --filter @monostack-kit/infra typecheck   # tsc --noEmit
pnpm --filter @monostack-kit/infra lint
```

That is the whole validation story today: the program compiles against `@pulumi/pulumi`, which is
enough to catch a broken import or a bad resource signature once resources exist. There is no
`build` script, so the root `pnpm build` skips this workspace. Nothing here runs in CI beyond
`typecheck` and `lint` — `pulumi preview` needs a stack and provider credentials.

## When resources arrive

- `Pulumi.<stack>.yaml` per environment (`dev`, `prod`), created by `pulumi stack init`. Stack config
  and secrets are set with `pulumi config set`, never committed as plain values.
- Split the program by resource group into `src/<area>.ts` (network, database, the API service, the
  static sites) and compose them from `index.ts`, which stays a manifest of what a stack contains.
- Export the values other tooling needs — the database connection string, the API URL — as Pulumi
  stack outputs, so nothing has to be copied by hand into an app's `.env`.
- `.pulumi/` (local state) is gitignored. If a backend other than the Pulumi service is used, say
  which one here.
