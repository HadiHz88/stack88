# @stack88/api

NestJS 12.6 on `@nestjs/platform-node`, ESM throughout, compiled with SWC (`typeCheck: true`).
PostgreSQL via `@nestjs/drizzle` + Drizzle ORM `1.0.0-rc.6`, authentication via
`@thallesp/nestjs-better-auth`, official Nest modules for cache, mail, storage, i18n, health
probes, and rate limiting, Scalar API reference at `/docs`, and optional traces to NestJS Observe.

## Directory layout

```text
src/
  main.ts                  bootstrap: ConsoleLogger (JSON in prod), route conflict policy, shutdown
  app.setup.ts             createHttpAdapter (NodeAdapter + trustProxy), security headers, CSRF, CORS, docs
  app.options.ts           the option bags app.setup.ts passes to security headers, CORS and CSRF
  app.module.ts            root module graph
  config/
    env.schema.ts          Zod 4 schema over the whole environment, side-effect free
    env.utils.ts           parseEnv: that schema plus the auth rules that compare variables (auth-env.*)
    env.ts                 parses process.env once at import time
    configs/*.config.ts    narrow injectable registerAs slices
  core/                    framework concerns and Nest module bindings; no domain knowledge
    auth/                  AppAuthModule, session types, and better-auth OpenAPI merger
    cache/                 AppCacheModule (@nestjs/cache-manager + @keyv/redis) + CacheKvService (Redis only)
    filters/               HttpExceptionFilter (localized ApiErrorBody + errorCode + Terminus 503 pass-through)
    http/                  @Endpoint (routes from contracts), x-request-id and request log middleware
    i18n/                  AppI18nModule (@nestjs/i18n) over @stack88/i18n JSON catalogs
    locks/                 AppLocksModule (@nestjs/locks) + LocksStoreService, the locks in Postgres
    mail/                  AppMailModule (@nestjs/mail) + MailService, MailComposer, MailOutboxService; React Email templates in templates/
    outbox/                AppOutboxModule (@nestjs/outbox) on its Postgres store, purge of old dead letters
    pipes/                 createValidationPipe: @nestjs/i18n's I18nStandardSchemaValidationPipe, localized issues
    storage/               AppStorageModule (@nestjs/storage S3Disk: RustFS locally, any S3 in prod) + ImageUploadsService
  lib/                     third-party SDK integration wrappers
    better-auth/           createAuth factory (password, email codes, magic links, 2FA, passkeys, admin) and CLI generator
    observe/               @nestjs/observe module + instrument hook
    swagger/               @nestjs/swagger OpenAPI document + Scalar reference at /docs
  database/
    database.module.ts     DatabaseModule wrapping @nestjs/drizzle
    drizzle.factory.ts     pg.Pool (with error listener & timeouts) + Drizzle client
    relations.ts           Drizzle 1.0 defineRelations registry
    migrate.ts             standalone production migrator (`node dist/database/migrate.js`)
    make-admin.ts          makes an account an admin (`node dist/database/make-admin.js <email>`)
    schema/
      columns.ts           reusable uuidPrimaryKey() and timestamps() (timestamptz) helpers
      users.ts             users domain table (including the role/ban columns better-auth reads)
      auth.ts              Better Auth plumbing tables (sessions, accounts, verifications, two_factors, passkeys)
      posts.ts             the example's posts, their join table and relations
      categories.ts        the example's categories
      index.ts             single re-export entry point for drizzle-kit and relations
  api/                     one folder per HTTP domain
    auth-config/           GET /v1/auth/config: the enabled sign-in methods and email verification mode
    health/                GET /health (readiness) and GET /health/live (liveness), VERSION_NEUTRAL
    users/                 the user record and GET/PATCH /v1/users/me (see Users)
      account/             changing your email and deleting your account (see Users)
      images/              the profile image routes (see Profile images)
      admin/               listing, roles and bans, for admins only
    posts/                 the example domain: drafts, ownership and categories (see Posts)
    categories/            the categories posts are filed under, managed by admins
  test/                    createTestApp / createInMemoryTestApp, shared test constants and sign-up helper
  app.e2e.spec.ts          cross-cutting HTTP behaviour (security headers, request id, CSRF)
  app.integration.spec.ts  the app against the compose.yaml services (pnpm test:integration)
drizzle/                   generated SQL migrations
Dockerfile                 multi-stage production image (turbo prune + pnpm deploy)
```

The `api-*` rules in the root `.dependency-cruiser.js` enforce the architecture:

- `api/` domains import neither `lib/` nor the vendor auth packages (`better-auth`,
  `@thallesp/nestjs-better-auth`); they read capabilities from `core/` or `@nestjs/*`.
- A domain does not import a sibling domain, and a `*.controller.ts` imports neither `database/`
  nor `drizzle-orm`.
- `core/` does not import `api/`. `lib/` imports neither `core/` nor `api/`, and one `lib/<vendor>/`
  does not import another.
- `database/` and `config/` are leaves: neither imports `api/`, `core/` or `lib/`, and `config/`
  does not import `database/`.
- Only `config/`, `lib/observe/` and `main.ts` import `config/env.ts`; everything else reads a config
  slice.
- A domain never imports `better-auth.config.ts`, which carries `BETTER_AUTH_SECRET`; it reads a
  narrow slice such as `auth-methods.config.ts`.
- Runtime code never imports the CLI entry points (`better-auth.generator.ts`, `migrate.ts`,
  `make-admin.ts`).
- `core/auth` reaches Redis through `core/cache`, never `@keyv/redis` or `storage.config.ts`.

## Running it

```sh
cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET
pnpm services:up                         # Postgres, Redis and RustFS in Docker
pnpm --filter @stack88/api db:migrate
pnpm --filter @stack88/api dev
```

| Script             | What it does                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `dev`              | `nest start --watch` (SWC)                                                                |
| `build`            | `nest build` (SWC + TypeScript type check)                                                |
| `start`            | `TZ=UTC NODE_ENV=production node --env-file-if-exists=.env.production.local dist/main.js` |
| `db:generate`      | diffs `src/database/schema` and writes a migration into `drizzle/`                        |
| `db:migrate`       | applies pending migrations with `drizzle-kit`                                             |
| `db:migrate:prod`  | applies pending migrations via `dist/database/migrate.js` (no CLI)                        |
| `db:make-admin`    | makes the account with the given email an admin, from the last build (see Users)          |
| `db:studio`        | opens Drizzle Studio against `DATABASE_URL`                                               |
| `auth:generate`    | writes Better Auth's generated schema to `.auth.generated.ts` (gitignored) for diffing    |
| `email:preview`    | React Email's preview server for `src/core/mail/templates` on http://localhost:3030       |
| `test`             | the `unit` and `e2e` projects, with no container and no network                           |
| `test:integration` | `*.integration.spec.ts` against Postgres, Redis and RustFS from `pnpm services:up`        |

## Environment

`.env` is loaded by Node (`process.loadEnvFile()`) outside production, parsed once at import time by
`config/env.ts`, and exposed to services through `config/configs/*.config.ts` slices.
`env.schema.spec.ts` fails if a variable is added to the schema without being documented in
`.env.example`.

| Variable                    | Notes                                                                        |
| --------------------------- | ---------------------------------------------------------------------------- |
| `NODE_ENV`                  | `development` \| `test` \| `production`, defaults to `development`           |
| `PORT`                      | defaults to `3000`                                                           |
| `API_PUBLIC_URL`            | public origin of this API, no path: auth callbacks and profile image URLs    |
| `DATABASE_URL`              | Postgres connection string                                                   |
| `BETTER_AUTH_SECRET`        | at least 32 characters (`openssl rand -base64 32`)                           |
| `TRUSTED_ORIGINS`           | comma-separated web and desktop origins (and mobile schemes like `myapp://`) |
| `TRUSTED_PROXIES`           | optional comma-separated reverse-proxy IPs, CIDRs, or `loopback`             |
| `API_DOCS`                  | optional `true` \| `false` override for `/docs` (defaults to off in prod)    |
| `AUTH_METHODS`              | optional comma list of sign-in methods, see below                            |
| `AUTH_EMAIL_VERIFICATION`   | optional `off` \| `optional` \| `required`, defaults to `optional`           |
| `AUTH_PASSKEY_RP_ID`        | optional passkey domain; defaults to the host of the first http(s) origin    |
| `AUTH_GOOGLE_CLIENT_ID`     | optional; must be paired with `AUTH_GOOGLE_CLIENT_SECRET`                    |
| `AUTH_GOOGLE_CLIENT_SECRET` | optional; must be paired with `AUTH_GOOGLE_CLIENT_ID`                        |
| `AUTH_APPLE_CLIENT_ID`      | optional; the Services ID, set with the three below                          |
| `AUTH_APPLE_TEAM_ID`        | optional; the Apple developer team                                           |
| `AUTH_APPLE_KEY_ID`         | optional; the ID of the key below                                            |
| `AUTH_APPLE_PRIVATE_KEY`    | optional; the content of its `.p8` file, `\n` for line breaks                |
| `AUTH_GITHUB_CLIENT_ID`     | optional; must be paired with `AUTH_GITHUB_CLIENT_SECRET`                    |
| `AUTH_GITHUB_CLIENT_SECRET` | optional; must be paired with `AUTH_GITHUB_CLIENT_ID`                        |
| `OBSERVE_APP_KEY`           | optional; must be paired with `OBSERVE_APP_SECRET`                           |
| `OBSERVE_APP_SECRET`        | optional; must be paired with `OBSERVE_APP_KEY`                              |
| `EMAIL_PROVIDER`            | `log` \| `resend`, defaults to `log`                                         |
| `EMAIL_FROM`                | required when `EMAIL_PROVIDER=resend`                                        |
| `RESEND_API_KEY`            | required when `EMAIL_PROVIDER=resend`                                        |
| `S3_BUCKET`                 | required; `.env.example` points at RustFS                                    |
| `S3_REGION`                 | required; `.env.example` points at RustFS                                    |
| `S3_ACCESS_KEY_ID`          | required; `.env.example` points at RustFS                                    |
| `S3_SECRET_ACCESS_KEY`      | required; `.env.example` points at RustFS                                    |
| `S3_ENDPOINT`               | S3-compatible endpoint (RustFS locally, R2, MinIO, Tigris); blank for AWS    |
| `CACHE_PROVIDER`            | `memory` \| `redis`, defaults to `memory`                                    |
| `REDIS_URL`                 | `redis://` or `rediss://`; required when `CACHE_PROVIDER=redis`              |

## Request pipeline & NestJS 12 features

- **HTTP adapter (`@nestjs/platform-node`):** runs directly on Node's `http` module (`NodeAdapter`)
  with `trustProxy` driven by `TRUSTED_PROXIES` and `return503OnClosing: true` for clean shutdowns.
  `req.ip` is the one client address in the app: the throttler keys on it, and `core/auth` hands it
  to Better Auth in its own header, so neither ever trusts an `X-Forwarded-For` a client wrote. Behind
  a reverse proxy, set `TRUSTED_PROXIES` to it; left blank, every request comes from the proxy's
  address and all clients share one rate limit.
  `express` remains a direct dependency only because `@thallesp/nestjs-better-auth` requires it for
  its body parser middleware.
- **Routes from contracts:** `@Endpoint(usersContract.me, { summary, response })` (`core/http`) gives
  a handler the method, path, version and status of its contract, documents the response schema, and
  fails typecheck when the handler returns another shape. The contract path is complete, so the
  class takes `@Controller()` with no path; `arch/endpoint-owns-route` rejects a prefix, and a
  second `@Get` or `@HttpCode` on the handler. The type check does not see extra fields, so a
  mapper's `parse` is still what keeps a private column out of a response. A route with no contract,
  such as an image stream, stays a plain `@Get` with its full path.
- **URI versioning & security headers:** All domain controllers default to `/v1/...`
  (`VersioningType.URI`), while `/health`, `/health/live`, `/api/auth/*`, and `/docs`
  stay unversioned. Every response carries `x-request-id` (reused when valid, otherwise generated;
  CORS exposes it to the web app, and the logs carry it as `requestId`) and NestJS 12.6's built-in `useSecurityHeaders()` (`x-content-type-options: nosniff`,
  `referrer-policy: no-referrer`, `x-frame-options: DENY`, `strict-transport-security` in
  production).
- **CORS & CSRF protection:** CORS allows the `TRUSTED_ORIGINS` entries that have a host —
  `http(s)://` sites and the desktop app's `tauri://localhost` — with credentials; bare mobile
  schemes like `myapp://` are left to Better Auth. NestJS 12.6's built-in `enableCsrfProtection()` enforces Fetch Metadata
  (`Sec-Fetch-Site`) + `Origin`/`Host` checks on state-changing requests outside `/api/auth/*`,
  where Better Auth runs its own origin check.
- **Rate limiting & auth guards:** `ThrottlerGuard` (`@nestjs/throttler`) runs before
  `@thallesp/nestjs-better-auth`'s global guard so anonymous floods are throttled before spending a
  session lookup. A route that needs another limit says so with `@Throttle()` (profile images allow
  1,000 reads a minute, since one admin page loads 100). `/api/auth/*` is served before Nest's
  guards, so Better Auth's own rate limiter covers it (on in production, counting in Redis when
  `CACHE_PROVIDER=redis`). Better Auth enables email/password, the `admin()` plugin (which refuses banned users), and `bearer()` for the
  Tauri desktop app (session token in a `set-auth-token` response header, accepted back as
  `Authorization: Bearer`), and
  wires `sendResetPassword` / `sendOneTimeCode` through `MailService` (`@nestjs/mail` +
  `@nestjs/i18n`, resolving the request's `Accept-Language` header). Those emails are saved after the
  reply, through `AuthBackgroundTasksService` (`core/auth`), so a known address answers as fast as
  an unknown one, and sent from the outbox (see Emails). Every route is private by
  default; mark public routes `@AllowAnonymous()` and inject sessions with `@Session()`.
- **Object storage is S3 everywhere:** `S3Disk` presigns uploads and downloads against
  `S3_ENDPOINT`. Locally that is the RustFS container from `compose.yaml`, whose bucket and CORS
  rules `pnpm services:up` creates from `docker/storage-cors.json`; in production it is AWS S3 or
  any S3-compatible store, given the same rules. The browser talks to the bucket directly, never
  through this API. The e2e tests swap in `@nestjs/storage`'s `InMemoryDisk`, so they need no
  container; the integration suite uses RustFS itself (see Testing).
- **Drizzle schema conventions:** One file per domain/aggregate under `src/database/schema/`
  (`users.ts` separate from `auth.ts`), using `uuidPrimaryKey()` and `timestamps()` (`timestamptz`)
  from `schema/columns.ts`, `snake_case` SQL columns and index names (`<table>_<col>_idx`), and
  explicit `onDelete` rules on every foreign key.
- **Validation & contracts:** the global pipe (`createValidationPipe()` in `core/pipes`, building
  `@nestjs/i18n`'s `I18nStandardSchemaValidationPipe`) validates `@Body({ schema })`,
  `@Query({ schema })`, and `@Param({ schema })` against Zod 4 schemas from `@stack88/schemas`
  and `@stack88/contracts`.
- **Error envelope & `errorCode`:** `HttpExceptionFilter` normalizes errors to `apiErrorSchema`
  (`{ statusCode, error, errorCode?, message, ctx? }`) in the request's language, forwarding Nest
  12's `HttpExceptionOptions` `errorCode` while preserving Terminus 503 health reports untouched.
  See [Errors](#errors).
- **Structured logging & route diagnostics:** `ConsoleLogger` switches to compact JSON with field
  redaction in production, the `logRequest` middleware logs one line per request (every status,
  the auth routes included), and
  `routeConflictPolicy: { duplicate: 'error', shadow: 'warn' }` fails fast on duplicate routes.

## Lists and paging

A list endpoint takes `?page=&pageSize=&sort=&q=`, the same keys `@stack88/table` keeps in the web
app's URL, and answers `{ items, total, page, pageSize }`. Both shapes come from
`@stack88/schemas`: `pageQuerySchema` (pages start at 1; `pageSize` defaults to 20 and caps at 100;
query-string numbers are coerced), `sortSchema(fields)` (each field, plus `-field` for descending)
and `pageSchema(item)`. A bad value, such as a sort key outside the list, gets the usual translated 400. Nothing reaches SQL unchecked.

`src/database/pagination.utils.ts` turns a parsed query into Drizzle: `pageWindow` gives the
`limit`/`offset`, `orderBySort` maps the sort key onto a whitelisted column map and always adds the
primary key last, so rows that tie keep a stable order from page to page. `containsFilter` is a
case-insensitive `ilike` with `%` and `_` escaped, and `toPage` builds the envelope. A page past
the end is an empty `items` with the real `total`, not a 404. `kit generate api-domain --table`
writes a service that uses all four.

These are offset pages: simple, and they can jump to any page, which is what the table's pager
needs. For very large tables, or ones that change fast enough for rows to shift between requests,
the upgrade path is keyset (cursor) paging on the same sort columns.

## Errors

Every error the filter writes carries a `message` in the request's `Accept-Language` (one of
`SUPPORTED_LOCALES`, English otherwise). The thrower's own text never reaches the client: `message` always comes
from the `errors` namespace of `@stack88/i18n`.

- **`errorCode`** is `HttpExceptionOptions.errorCode`, then `body.errorCode`, then the code of the
  status (`STATUS_ERROR_CODES`: 400, 401, 403, 404, 429 and 500). It is never translated.
- **`message`** is `errors.codes.<errorCode>` for a code in `ERROR_CODES`. A code outside the
  dictionary, or a status without a code, gets the generic `BAD_REQUEST` copy for a 4xx and
  `INTERNAL_ERROR` for a 5xx. Unexpected (non-HTTP) errors are logged and answered with a
  translated 500.
- **Specific copy:** put `i18nKey` (any catalog key) and optional `args` in the body. Both are
  stripped from the envelope; an unknown key is logged and falls back to the code's message.

  ```ts
  throw new NotFoundException(
    { i18nKey: 'errors.posts.notFound', args: { id } },
    { errorCode: ERROR_CODES.NOT_FOUND },
  );
  ```

- **A new code** goes in `ERROR_CODES` (`@stack88/schemas`) and in `errors.codes` of every
  locale. `errors.codes.${ErrorCode}` is a typed `i18n.t()` key, so a code without its English copy
  fails typecheck, and `catalogs.spec.ts` catches one missing in another locale.
- **Validation:** the global `I18nStandardSchemaValidationPipe` (`core/pipes/validation.factory.ts`)
  translates each Zod issue from `errors.validation`, trying `<code>.<format>`, `<code>.<origin>`,
  `<code>`, then the shared `invalid` (`core/pipes/validation.utils.ts`). Counted messages (`too_small.string`) get `{count}`
  and pick their plural form from it. A schema's own `error` text is replaced the same way; give a
  field specific copy with `i18nIssueMessage(key)` from `@nestjs/i18n`.
- **Plurals:** the catalogs write i18next's `key_one` / `key_other`; `foldCatalogs`
  (`core/i18n/i18n.utils.ts`) folds them into the `key: { one, other }` leaves `@nestjs/i18n` reads,
  and `AppTranslations` types the folded shape.
- **Outside the locale context:** `@nestjs/i18n` resolves the language in module middleware, so
  the CSRF check (`enableCsrfProtection`, which runs before it) answers in English. Only untrusted
  origins reach it.
- **better-auth** routes (`/api/auth/*`) answer with better-auth's own `{ code, message }` in
  English: its handler runs as raw adapter middleware, outside Nest's filters. The web and mobile
  apps map those codes to their own copy (`AUTH_ERROR_KEYS`). Translating them here would mean
  rewriting better-auth's responses in `lib/better-auth`, which cannot reach `core/i18n`.

## Auth

better-auth runs behind `core/auth`. Domains import `@AllowAnonymous()` and `@Session()` from
`core/auth/auth.decorators.ts` and the `AuthSession` / `SessionUser` types from
`core/auth/auth.types.ts`, never the vendor packages (oxlint blocks it under `api/`). Those types
are written by hand: `auth.types.spec.ts` fails typecheck when better-auth's session stops fitting
them, so a field a domain needs is added there first.

- **Body parsing:** `main.ts` creates the app with `bodyParser: false` because
  `@thallesp/nestjs-better-auth` installs JSON parsing itself, skipping `/api/auth/*` and signed
  uploads (`isJsonRequest`). Drop that module and drop the flag with it, or no route parses a body.
- **Sign-in methods:** `AUTH_METHODS` picks them from `password`, `email-code`, `magic-link`,
  `passkey` and `two-factor`. Left blank it means `password,email-code,passkey,two-factor`:
  - **`password`** (`emailAndPassword`), with reset by emailed link; a reset signs out every device.
    In production a new password found in a known data leak is refused (`PASSWORD_COMPROMISED`).
    `better-auth-breached-passwords.options.ts` asks Have I Been Pwned with the first five characters
    of the password's hash, and accepts the password when the service does not answer in two seconds.
  - **`email-code`** (`emailOTP`): a 6-digit code by email instead of a password. Codes last
    `AUTH_OTP_EXPIRES_IN_MINUTES`, are stored hashed, and allow five attempts.
  - **`magic-link`** (`magicLink`): a link by email that signs in once. Off by default because an
    installed app cannot use it: the link opens the browser, which gets the session.
  - **`passkey`** (`@better-auth/passkey`) for the http(s) origins of `TRUSTED_ORIGINS` under
    `AUTH_PASSKEY_RP_ID`.
  - **`two-factor`** (`twoFactor`): an authenticator app or a backup code, asked for after a
    password, an emailed code, a magic link, Google, Apple or GitHub, or an address confirmed while signed out. It needs
    `password`, which turns it on and off. better-auth only challenges passwords by itself, so
    `better-auth-two-factor.options.ts` widens its hook to `AUTH_INBOX_SIGN_IN_PATHS` and
    `AUTH_SOCIAL_SIGN_IN_PATHS`: a new way in goes on one of those lists. No second code is ever mailed, or an open inbox would pass both
    steps by resetting the password first. Passkeys skip the step, since they prove the device.
    A pending challenge is a cookie, and also a `set-two-factor-challenge` header that the desktop
    app sends back as `x-two-factor-challenge`.

  **Google, Apple and GitHub** (`socialProviders`, `better-auth-social.options.ts`) are on when all of a
  provider's keys are set, whatever `AUTH_METHODS` says. `GET /v1/auth/config` lists the ones that
  are. The callback to register is `<API_PUBLIC_URL>/api/auth/callback/<provider>`.
  - **Existing accounts:** the sign-in joins an account with the same email only when the provider
    and this API have both confirmed the address; otherwise it comes back with `account_not_linked`.
    A later email change does not break the link, which is by the provider's own id.
  - **New accounts** have no password. An address the provider has not confirmed is refused
    (`refuseUnverifiedSocialEmail`).
  - **Apple** has a signing key instead of a secret, so `better-auth-apple.utils.ts` signs a
    five-minute one for each exchange. It posts its answer from `appleid.apple.com`, which is a
    trusted origin while Apple is on. It refuses `http` and `localhost`, sends the name on the first
    consent only, and may give a relay address, which matches no existing account.
  - **Left out:** the provider's picture, whose host the web app's CSP refuses; copying it into
    storage is the upgrade path. A settings card to connect and disconnect providers is another:
    better-auth already serves `/link-social` and `/unlink-account`. Provider tokens are stored
    encrypted and nothing reads them, so deleting an account does not revoke Apple's, which the App
    Store asks of an iOS app that offers this sign-in.

  With `password` on, code and link sign-ins never create accounts (`disableSignUp`): sign-up asks
  for a password. Without it they do, keeping the name the sign-up form sends, so `email-code` or
  `magic-link` alone is a complete passwordless setup. Every plugin stays mounted whatever the
  list, so the schema never changes; a method left out loses its routes (`disabledPaths`, from
  `AUTH_METHOD_PATHS`) and answers 404. Turning `two-factor` off stops new enrolments only: accounts
  that have it keep being asked. `GET /v1/auth/config` (`api/auth-config/`) tells clients the list
  and the verification mode, so the web app draws the matching pages.

  `AUTH_EMAIL_VERIFICATION` decides what happens to the address of a password account. `optional`
  mails a code on sign-up and lets the person in; the web app shows a banner until it is confirmed.
  `required` returns no session at sign-up and refuses password sign-in with `EMAIL_NOT_VERIFIED`
  and a fresh code until it is. `off` sends nothing. Codes and links confirm the address by
  themselves. Codes replace verification links because a link would open the browser instead of
  an installed app.

  `parseEnv` (`config/env.utils.ts`) refuses, at startup, a list nobody can sign up with, `two-factor` without
  `password`, a passkey domain no web origin sits under, and `EMAIL_PROVIDER=log` in production when
  signing in depends on email. `MailService` writes every email from `emails.*` (see Emails).

- **Schema ownership:** `schema/auth.ts` belongs to better-auth, as do `impersonatedBy` on
  `sessions` (the `admin()` plugin) and `twoFactorEnabled` on `users` (the `twoFactor()` plugin).
  `role`, `banned`, `banReason` and `banExpires` are the users module's (see Users): the plugin only
  reads them, to refuse a banned sign-in and put `role` on the session. After upgrading
  better-auth or adding a plugin, diff them against the output of
  `pnpm --filter @stack88/api auth:generate`. The adapter is `@better-auth/drizzle-adapter/relations-v2`,
  the one for `defineRelations`. It reads a session and its user in one query (`joins`), and writes
  what belongs together, such as a new user and their password, in one transaction.
- **Replacing better-auth:** on the server that means `lib/better-auth/`, `core/auth/`,
  `config/configs/better-auth.config.ts` and `BETTER_AUTH_SECRET`, `AUTH_BASE_PATH` in `app.setup.ts` and `app.options.ts`, the tables
  above, the `auth:generate` script, and `core/auth/auth.e2e.spec.ts`. A replacement keeps
  the two decorators, a global guard that rejects anonymous requests, and the `AuthSession` shape.
  It also implements `AuthSessionsService`'s `refresh` and `revoke`, `AuthIdentityService` and
  `AuthEmailChangeService` (see Users), and refuses sign-in to banned users. Nothing in `api/users`, the contracts or the web's `features/users` changes. The web and
  mobile apps call better-auth's client for sign-in and sessions (web's `features/auth/`, mobile's
  `lib/auth-client.ts` and `features/auth/`); rewriting those is the larger part of the job.

## Users

`api/users` owns the user record. Profile edits (`PATCH /v1/users/me`, the image routes) and the
admin routes write `users` with Drizzle, never through better-auth:

- `GET /v1/users` pages, sorts (`name`, `email`, `role`, `createdAt`), searches name or email with
  `q`, and filters by `role`.
- `PUT /v1/users/role`, `POST /v1/users/ban` and `POST /v1/users/unban` take up to `USER_BULK_MAX`
  ids and change them in one statement. They answer `{ updated }`, the number of selected ids that
  matched a user: an id with no user is skipped, and a user already in that state still counts. An
  admin cannot ban or demote themselves (`CANNOT_MODIFY_SELF`).

All four are `@Roles([ADMIN_ROLE])`, from `core/auth`. After a write the service calls
`AuthSessionsService`: `refresh` rewrites the user in sessions cached in Redis, so a new name or
role shows up without signing in again, and `revoke` ends a banned user's sessions. better-auth's
own `/admin/*` and `/update-user` routes are switched off (`userRecordPaths`), so there is one way
to change a user.

Every account signs up as a plain user, and only an admin can make another one, so the first admin
comes from a command. Sign up through the web app, then run this from the repo root:

```sh
pnpm --filter @stack88/api db:make-admin you@example.com
```

It runs the compiled `dist/database/make-admin.js`, which `dev` and `build` write, and needs only
`DATABASE_URL`. The production image carries the same file. It promotes an existing account instead of
creating one, so no password ends up in the shell history.

Sign out and back in so the session carries the new role: unlike the admin routes, the command does not
refresh sessions cached in Redis.

### Changing your email, deleting your account

`users/account` holds both. A session is not enough for either: the person proves who they are again
(`AuthIdentityService`), so an unlocked laptop cannot take the account over or erase it.

- **The proof** is the password, or a code mailed to the current address when the account has none.
  With two-step verification on, it is also a code from the app or a backup code, checked last so a
  wrong password never spends a backup code. `GET /v1/users/me/identity` says which ones an account
  needs, and `POST /v1/users/me/identity/code` mails the code. A refusal is a 400 with
  `INVALID_PASSWORD`, `INVALID_CODE` or `INVALID_TWO_FACTOR_CODE`.
- **Email:** `POST /v1/users/me/email/code` takes the new address and the proof, and mails a code to
  that address. `PUT /v1/users/me/email` with the code makes the change; until then nothing moves. An
  address that already has an account gets the same answer and no email, so the route cannot tell who
  signed up. After the change the old address gets a notice, and reset links already mailed there stop
  working. Other devices stay signed in.
- **Deletion:** `POST /v1/users/me/delete` takes the proof (a `POST`, because some proxies drop the
  body of a `DELETE`). It is immediate and permanent. Sessions, sign-in methods and every table that
  references `users` with `onDelete: 'cascade'` go with the row, cached sessions are revoked, the
  profile image is deleted, and a notice is mailed. The only admin who is not banned gets a 409
  `LAST_ADMIN`. A new table that points at a user decides here what happens to its rows: cascade, or
  `set null` for what must outlive the person, such as invoices.

Codes come from `AuthCodesService`: hashed, `AUTH_OTP_EXPIRES_IN_MINUTES` long, five attempts. All of
these routes but the `GET` allow `IDENTITY_THROTTLE` requests a minute. With `EMAIL_PROVIDER=log`
nobody receives a code, so changing an email in production needs a real provider. A grace period
before deletion is the upgrade path: a `deletedAt` column, a sign-in check and a nightly job.

## Posts

`api/posts` and `api/categories` are the worked example: two small domains that show the patterns
`users` has no use for.

| Route                          | Who                                    |
| ------------------------------ | -------------------------------------- |
| `GET /v1/posts`                | anyone; published posts only           |
| `GET /v1/posts/by-slug/:slug`  | anyone; a draft only for its author    |
| `GET /v1/posts/mine`           | the author, filtered by `status`       |
| `POST /v1/posts`               | any signed-in user                     |
| `PATCH`/`DELETE /v1/posts/:id` | the author, or an admin once published |
| `POST /v1/posts/covers/upload` | any signed-in user                     |
| `GET /v1/posts/covers/…`       | anyone with the URL                    |
| `GET /v1/categories`           | anyone                                 |
| the other category routes      | admins                                 |

- **Two domains, one relation:** posts need categories, and a domain never imports a sibling. They
  meet in `database/schema`, where `posts.ts` holds the `post_categories` join table and the
  many-to-many relation.
- **Filtering by a relation:** `?category=<slug>` uses `exists`, not a join, which would repeat a
  post per matching row and throw off the page and the total.
- **One transaction per write:** a post and its categories are saved together or not at all.
- **Constraints decide:** nothing checks first whether a title is free or a category exists, since
  another request could change the answer. The write runs, and `violatedConstraint`
  (`database/constraints.utils.ts`) turns the constraint it broke into a 409 `NAME_TAKEN` or a 400
  `CATEGORY_NOT_FOUND`.
- **404 before 403:** someone else's draft answers 404, admins included, because a 403 would confirm
  it exists. A published post that is not yours answers 403.
- **Scheduled publishing:** a draft with a `publishAt` goes live by itself. `posts.job.ts` publishes
  the due ones every minute in one `UPDATE`, so several instances can run it at once. A scheduled
  post is still a draft, not a third status, so every rule about drafts holds until then.
- **Cover images:** uploaded like a profile image (see below), then saved with the post. A new post
  has no id yet, so the key is in the uploader's folder, `covers/<userId>/<uuid>.<ext>`, and goes in
  `cover: { key, alt }` on create or update. Leaving `cover` out keeps it, `null` removes it.
  - **Whose key:** a new key must be in the caller's folder, or the answer is 403. The key the post
    already has is always accepted, so an admin can edit a post without breaking a cover its author
    uploaded. A key with no file, or one another post uses, answers 400 `COVER_NOT_FOUND`.
  - **Draft covers are not checked:** the URL opens for anyone who has it, as with profile images,
    because an `<img>` cannot send an `Authorization` header. Only the author is ever given a
    draft's URL. Someone who saw the post while it was published can still open its cover after it
    goes back to a draft; removing or replacing the cover deletes the file.
  - **`alt` is required, and may be empty:** empty means the image is decorative.
  - **Cleaning up:** the old file goes once the database has the change. `post-covers.job.ts` deletes
    covers over a day old that no post points at, every day at 03:00 UTC: uploads never saved, and
    those of an account that was deleted.
  - **One size:** the API serves the file as uploaded, up to `POST_COVER_MAX_BYTES`, in lists too. An
    image CDN in front of the route is the upgrade path once that costs too much.
- **Stable slugs:** `toSlug` (`database/slug.utils.ts`) makes one from the title or name on creation
  and keeps Arabic and other scripts. Later edits leave it alone, so links keep working.
- **Build before `db:generate`:** `schema/posts.ts` reads the post statuses from `@stack88/schemas`,
  so the table and the contract share one list, and drizzle-kit needs that package's `dist/`.
- **Lists leave the body out:** `postSummarySchema` is the list item, `postSchema` the whole post.

## Profile images

`ImageUploadsService` (`core/storage`) signs an upload, checks the file that arrived, serves it and
deletes the ones nothing points at. It knows no domain: `users/images` gives it a folder, a size cap
and the keys in use.

The client never names a storage key or sends a file through a JSON route:

1. `POST /v1/users/me/image/upload` takes `{ contentType, contentLength }` (PNG, JPEG, WebP or GIF,
   at most `USER_IMAGE_MAX_BYTES`, both in `@stack88/schemas`) and answers a signed upload for a
   key the API picks, `avatars/<userId>/<uuid>.<ext>`. The URL pins the type and exact length.
2. The client `PUT`s the file straight to the bucket with the returned headers.
3. `PUT /v1/users/me/image` with `{ key }` checks the key is in the caller's folder and the file is
   there, sets `image` to `<API_PUBLIC_URL>/v1/users/<userId>/image/<uuid>.<ext>`, and deletes the
   previous file when it was one of ours (an OAuth provider's URL is left alone).

`DELETE /v1/users/me/image` clears `image` and deletes the file the same way.

`GET /v1/users/:userId/image/:fileName` streams the file with `serveFile`. It is public like any
avatar: the random file name is the secret, an `<img>` cannot send an `Authorization` header,
and serving through the API keeps one origin in the web app's `img-src` whatever the disk. Each
upload has a new name, so responses are `immutable`. The write is the users module's like any
profile edit, so sessions cached in Redis see the new image (see Users).

- **CORS and CSP:** the browser uploads straight to the bucket, so a production bucket needs the
  rules in `docker/storage-cors.json` with its own web origins
  (`aws s3api put-bucket-cors --bucket <name> --cors-configuration file://docker/storage-cors.json`),
  and the web build needs the bucket's origin in `VITE_STORAGE_URL`.
- **Abandoned uploads:** a signed upload that is never confirmed leaves its file behind.
  `user-images.job.ts` deletes the files under `avatars/` that are over a day old and that no
  `users.image` points at. **Give each environment its own bucket:** in a shared one, each API would
  delete the images only the other's database knows. The bucket's
  key needs permission to list it, not only to read and write files.
- **Larger files:** a single signed `PUT` suits images. Video or other large media would use
  `S3Disk.createMultipartUpload()` (`@nestjs/storage` 1.0): sign each part, then complete the
  upload, so a dropped connection retries one part rather than the whole file.

## Official NestJS modules

| Capability    | Module                  | Local default (zero credentials)            | Production provider                     |
| ------------- | ----------------------- | ------------------------------------------- | --------------------------------------- |
| Database      | `@nestjs/drizzle`       | Postgres via `DATABASE_URL`                 | Postgres (`@InjectDrizzle()`)           |
| Cache         | `@nestjs/cache-manager` | in-memory Keyv (`CACHE_MANAGER`)            | `@keyv/redis` (`createKeyvNonBlocking`) |
| Mail          | `@nestjs/mail`          | `LogMailTransport` (`Mailer`)               | `ResendTransport`                       |
| Storage       | `@nestjs/storage`       | `S3Disk` on the RustFS container            | `S3Disk` (AWS / R2 / Tigris / B2)       |
| i18n          | `@nestjs/i18n`          | `InMemoryI18nLoader` over `@stack88/i18n`   | same, `missingKey: 'fallback'`          |
| Health        | `@nestjs/terminus`      | `GET /health` (DB + Redis) & `/health/live` | same, driver errors sanitized           |
| Rate limiting | `@nestjs/throttler`     | per-process memory storage                  | swap `storage` for multi-instance Redis |
| Scheduling    | `@nestjs/schedule`      | cron jobs inside the API process            | same, on every instance (see below)     |
| Outbox        | `@nestjs/outbox`        | `PostgresOutboxStore`, relay in the process | same, instances share the work          |
| Locks         | `@nestjs/locks`         | `LocksStoreService`, a Postgres table       | same                                    |

## Emails

`MailService` renders each email with [React Email](https://react.email) and `MailOutboxService`
saves the HTML and its plain-text version to the outbox. Its relay, inside every API process, hands
them to `@nestjs/mail`'s `Mailer`, which sends through `LogMailTransport` or, with
`EMAIL_PROVIDER=resend`, `ResendTransport`.

- **Delivery:** a saved email goes out at once, and again with growing waits while the provider is
  down, whether or not the API restarts in between. When an instance dies while sending, another
  takes the email over about 30 seconds later. The one gap left is a crash in the moment between
  the reply and the save.
- **Sent twice?** An email can reach the provider twice, always with the same idempotency key, which
  Resend drops for 24 hours.
- **Giving up:** an email whose code or link has expired, or that the provider refuses for good,
  moves to `nest_outbox.dead_letters` with the reason, and is deleted after 30 days.
  `OutboxDeadLetters` (`@nestjs/outbox`) lists and requeues them.
- **Sealed:** queued emails are encrypted with a key derived from `BETTER_AUTH_SECRET`, since they
  carry codes and links the auth tables only keep hashed. Emails still queued when the secret
  changes cannot be opened and become dead letters.
- **Tables:** the outbox keeps its own schema, `nest_outbox`, outside Drizzle's. The API creates it at
  startup in development, and `db:migrate:prod` in production, where the database user needs the
  `CREATE` privilege on the database.

- **Language:** each email is written in the best match of the request's `Accept-Language`. The web
  and mobile auth clients send the language the person picked, so an email follows the app, not
  the browser. Right-to-left languages get a right-to-left layout.
- **Templates** (`core/mail/templates/*.email.tsx`) take every string already translated, so the
  copy stays in `@stack88/i18n`'s `emails.json` and a template never calls `I18nService`. They
  default-export the component and set `PreviewProps` from the English catalog because
  `email:preview` requires both. `mail-layout.tsx` is the shared frame; colours are the light role
  tokens in hex (`MAIL_COLORS`), since mail clients read neither oklch nor CSS variables.
- **A new email:** add its copy to `emails.json` in every locale, a template (or reuse `link`,
  `code` or `notice`), and a `MailService` method that translates and renders it.
- **JSX:** `.swcrc` switches SWC to the automatic JSX runtime; Nest's defaults compile `.tsx` to
  `React.createElement` without importing React.

## Scheduled jobs

`@nestjs/schedule` runs methods on a clock, inside the API process. A job lives with its domain in
`<name>.job.ts`, a provider whose methods carry `@Cron()`:

| Job                         | When             | What it does                                       |
| --------------------------- | ---------------- | -------------------------------------------------- |
| `user-images:delete-unused` | 03:00 UTC, daily | deletes uploads nobody confirmed for a day or more |
| `outbox:purge-dead-letters` | 04:00 UTC, daily | deletes failed outbox messages after 30 days       |

- **Every instance ticks at the same second.** `@OnOneInstance({ key })` from
  [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks) under `@Cron()` lets one of them run
  the job and the others skip it; if that one dies, another takes over within 30 seconds. Use it
  unless the job is a single cheap statement. Always pass `key`: the default is the class and method
  name, so a rename would run the job twice during a deploy.
- **Still write a job so that running it twice does no harm.** A lock can be lost mid-run, for example
  when the database is out of reach for longer than its 30 seconds.
- **Nothing is queued or retried.** A run the API was down for is skipped, and a failed one is logged.
  Write a job to pick up whatever is due now, not what became due since its last run, and the next
  run catches up.
- **`name`** is how a test or the `SchedulerRegistry` finds the job. **`waitForCompletion: true`**
  skips a run while the last is still going, and makes a shutdown wait for it.
- **In tests the clock is off:** `createTestApp` stops every job, and a test runs one with
  `app.get(SchedulerRegistry).getCronJob(name).fireOnTick()`.

## API documentation

`@nestjs/swagger` generates the OpenAPI 3.0 document from the same Standard Schema declarations the
controllers use and the response schemas `@Endpoint` reads from the contracts, merges better-auth's
OpenAPI fragment, exposes the JSON at `/docs-json`, and serves a Scalar reference UI
(`@scalar/nestjs-api-reference`, telemetry and hosted extras disabled) at `/docs`. Disabled in
production unless `API_DOCS=true`.

## Testing

Three Vitest projects in `vitest.config.ts`, the first two being what NestJS calls unit and
end-to-end tests. All specs sit beside the code they cover, rather than in the `test/` folder a
fresh `nest new` project gets, as everywhere else in this repo. `test.env` in the same file sets the
environment for every project, so specs never write `process.env`.

- **`unit`** (`pnpm test`): every other `*.spec.ts`. A provider is built with
  `Test.createTestingModule({ providers: [Service, { provide: Dependency, useValue: fake }] })`.
- **`e2e`** (`pnpm test`): `*.e2e.spec.ts`, beside the domain or core module they cover. Each file
  boots the whole `AppModule` with `createInMemoryTestApp()` from `src/test/`: PGlite with every
  migration, the memory cache and `InMemoryDisk`, requests through `NodeAdapter.inject()`. No
  Docker, no network, a few seconds per file; this is where most API behaviour is tested. A file
  signs up its own users with `signUp()`, and returns `api.close` from `beforeAll` so a failed
  start reports its own error rather than one from the teardown. Auth emails leave after the
  response, so `await api.settle()` before reading a spied `Mailer.send`.
- **`integration`** (`pnpm test:integration`): `*.integration.spec.ts`, which boots `AppModule`
  against the Postgres, Redis (`CACHE_PROVIDER=redis`) and RustFS that `pnpm services:up` starts.
  It migrates a database of its own, `stack88_integration`, and drops it afterwards, so it leaves
  `stack88_db` alone. It covers what the fakes cannot: Postgres migrations, the session cached in
  Redis, presigned uploads that RustFS checks against their signature, replacing and removing the
  stored file, and the bucket's CORS rules from `docker/storage-cors.json`. It has its own CI job.

```sh
pnpm services:up
pnpm test:integration
pnpm services:down
```

## Docker

Build from the repository root:

```sh
docker build -f apps/api/Dockerfile -t stack88-api .
```

The runtime image runs as `node` with `TZ=UTC`, exposes port `3000`, checks `/health`, and includes
`drizzle/` + `dist/database/migrate.js` so migrations run cleanly via
`node dist/database/migrate.js` before starting the server.
