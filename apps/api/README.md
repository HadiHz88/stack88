# @monostack-kit/api

NestJS 12 on the Express adapter, ESM throughout. PostgreSQL through Drizzle ORM, authentication
through better-auth with email and password. Two routes exist: a public health check and one
protected example that returns the session user. Traces go to NestJS Observe and the OpenAPI
document is generated from the same Zod schemas the handlers return.

## Directory layout

```text
src/
  main.ts                bootstrap: CORS, the mounts, body parser, interceptor, filter
  app.module.ts          the module graph, nothing else
  config/env.schema.ts   the Zod schema over the whole environment, and nothing else
  config/env.ts          reads process.env through it once, at import
  config/*.config.ts     one narrow, injectable slice per consumer
  core/                  framework concerns and capability ports; no domain knowledge
    auth/                the global guard, @Public(), @Session(), the better-auth mount
    cache/               the CacheService port and the memory provider
    email/               the EmailService port and the log provider
    storage/             the StorageService port and the local provider
    filters/             HttpExceptionFilter — the one response shape for every error
    interceptors/        RequestLoggingInterceptor
    pipes/               the global validation pipe and its error shape
  lib/                   one folder per third party, named after it
    better-auth/         the better-auth instance: factory, Nest module and service
    keyv-redis/          the CacheService provider backed by Keyv over Redis
    resend/              the EmailService provider backed by Resend
    s3/                  the StorageService provider backed by any S3-compatible store
    observe/             the @nestjs/observe module and its instrument hook, from one call
    swagger/             the OpenAPI document and the /docs UI
  database/              DatabaseModule, DatabaseService and the generated auth tables
    schema/auth.ts       generated — never hand-edit, see "Database workflow"
  api/                   one folder per domain, mounted by app.module.ts
    health/              GET /health
    users/               GET /users/me
drizzle/                 generated SQL migrations
drizzle.config.ts        drizzle-kit wiring, points at src/database/schema/index.ts
```

The three top folders answer three different questions, and the folder a file belongs in is decided
by what makes it change:

| Folder              | Named after     | Changes when                                   |
| ------------------- | --------------- | ---------------------------------------------- |
| `lib/<vendor>`      | the SDK         | you swap the provider                          |
| `core/<capability>` | the capability  | the app's contract for that capability changes |
| `api/<domain>`      | the URL surface | you add or change routes                       |

Two `depcruise` rules hold the arrows down, so a violation fails `pnpm check` rather than review:
`api/` may not import `lib/` (a domain reads the capability, never the SDK behind it), and `core/`
may not import `api/` (every domain depends on `core/`, so it can know nothing about any of them).
`core/` importing `lib/` is the binding, and is the point.

## Running it

```sh
cp .env.example .env         # then set BETTER_AUTH_SECRET
pnpm services:up             # from the repo root: Postgres and Redis in Docker
pnpm --filter @monostack-kit/api db:migrate
pnpm --filter @monostack-kit/api dev
```

`compose.yaml` at the repo root brings up Postgres on `5432` with the `monostack_kit` database
already created, and Redis on `6379` — the two addresses `.env.example` already points at. A local
Postgres or Redis works just as well; nothing here knows the difference.

The API listens on `http://localhost:3000`. From the repo root, `pnpm dev` starts it together with
everything else.

| Script                                  | What it does                                                          |
| --------------------------------------- | --------------------------------------------------------------------- |
| `dev`                                   | `nest start --watch`                                                  |
| `start`                                 | runs the build in production mode, see below                          |
| `build` / `typecheck` / `lint` / `test` | the workspace-wide quality bar                                        |
| `db:generate`                           | diffs `src/database/schema` and writes a migration into `drizzle/`    |
| `db:migrate`                            | applies pending migrations                                            |
| `db:studio`                             | opens Drizzle Studio against `DATABASE_URL`                           |
| `auth:generate`                         | regenerates `src/database/schema/auth.ts` from the better-auth config |

### Running the build

`pnpm --filter @monostack-kit/api start` runs `dist/` the way a deployment does:

```sh
NODE_ENV=production node --env-file-if-exists=.env.production.local dist/main.js
```

Both halves of that are load-bearing. **`NODE_ENV` is set by the script, not by a file**, because
`env.ts` has to decide whether to read `.env` before any file has told it which environment this is —
a mode read out of `.env` would always say `development`, and the build would quietly serve `/docs`
and register the OpenAPI plugin. **`--env-file-if-exists`** then fills in the rest for a local
production run, and does nothing on a platform that has no such file. `NODE_ENV` survives either way:
Node leaves variables already in the environment alone, so neither the file nor the flag can
downgrade the mode.

`.env.production.local` is gitignored and optional. Without it, every variable has to come from the
real environment — which is what a deployment does — and a missing one stops the process at startup
rather than falling back to development. There is no mode-suffixed file convention here beyond that
one path: `env.ts` reads `.env` and nothing else. `apps/web` is Vite and _does_ resolve
`.env.[mode].local` by itself, which is the one place the two apps differ on this.

The bootstrap line names the mode it resolved — `API listening on http://localhost:3000 in production
mode` — so a build running in the wrong one is visible in the first second.

The Nest scaffold names these `start`, `start:dev`, `start:debug` and `start:prod`. This app has
`dev` and `start` instead: `dev` is what the other three apps call it, so one `turbo run dev` reaches
all of them, and `start` is the script a container image or a PaaS already runs without being told
which one to use.

## Environment

`.env` is read by Node itself (`process.loadEnvFile()`), so there is no `dotenv` dependency and no
loader to configure. Production is expected to get its environment from the platform: the `.env` file
is only read when `NODE_ENV` is not `production`.

Config is two layers, and the split is the point.

**`config/env.schema.ts`** is the whole environment as one Zod schema, plus `parseEnv`. It has no
side effects and reads nothing ambient, which is what makes it the only part with tests —
`env.schema.spec.ts` covers the defaults, the `WEB_URL` origin normalization and the observe
pair-or-neither rule, and asserts that every key in the schema also appears in `.env.example`.

**`config/env.ts`** applies it to `process.env` once, at import time, and exports a frozen object. A
missing or malformed variable therefore stops the process at startup rather than surfacing as
`undefined` inside a request. Import time matters beyond fail-fast: `lib/observe` has to decide
whether to register at all while `app.module.ts` is still being evaluated, which is earlier than any
Nest lifecycle hook can run.

| Variable               | Notes                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| `NODE_ENV`             | `development` \| `test` \| `production`, defaults to `development`     |
| `PORT`                 | defaults to `3000`                                                     |
| `DATABASE_URL`         | Postgres connection string; local database name is `monostack_kit`     |
| `BETTER_AUTH_SECRET`   | at least 32 characters — `openssl rand -base64 32`                     |
| `BETTER_AUTH_URL`      | where this API is reachable                                            |
| `WEB_URL`              | the single browser origin allowed to send credentialed requests        |
| `OBSERVE_APP_KEY`      | optional; set together with the secret to turn observability on        |
| `OBSERVE_APP_SECRET`   | optional; setting one without the other stops the process              |
| `EMAIL_PROVIDER`       | `log` \| `resend`, defaults to `log`                                   |
| `EMAIL_FROM`           | the sender address; required when the provider is `resend`             |
| `RESEND_API_KEY`       | required when the provider is `resend`                                 |
| `STORAGE_PROVIDER`     | `local` \| `s3`, defaults to `local`                                   |
| `STORAGE_LOCAL_DIR`    | where the `local` provider writes, defaults to `.storage` (gitignored) |
| `S3_BUCKET`            | required when the provider is `s3`                                     |
| `S3_REGION`            | required when the provider is `s3`                                     |
| `S3_ACCESS_KEY_ID`     | required when the provider is `s3`                                     |
| `S3_SECRET_ACCESS_KEY` | required when the provider is `s3`                                     |
| `S3_ENDPOINT`          | optional; set it for R2, MinIO or any other S3-compatible store        |
| `CACHE_PROVIDER`       | `memory` \| `redis`, defaults to `memory`                              |
| `REDIS_URL`            | `redis://` or `rediss://`; required when the provider is `redis`       |

**`config/*.config.ts`** are the injectable slices, one per consumer, through `@nestjs/config`'s
`registerAs`:

```ts
export const databaseConfig = registerAs('database', () => ({ url: env.DATABASE_URL }));
```

The owning module imports `ConfigModule.forFeature(databaseConfig)` and the service takes it in its
constructor:

```ts
constructor(@Inject(databaseConfig.KEY) config: ConfigType<typeof databaseConfig>) {
  this.pool = new Pool({ connectionString: config.url });
}
```

`ConfigType` is inferred from the factory, so a new field needs no type written twice, and
`DatabaseService` now depends on `{ url }` rather than on an object that also holds the auth secret.
`main.ts` reads the `app` slice the same way, out of the container, with
`app.get<ConfigType<typeof appConfig>>(appConfig.KEY)`.

`ConfigModule.forRoot` is deliberately given **no** `validate` function. `env.ts` has already parsed
and thrown by the time Nest starts, so a second pass would only be able to fail later and less
clearly. That is the one place this diverges from the apamea pattern it otherwise follows: there,
`validateEnv` runs inside `forRoot` and slices read a `getValidatedEnv()` singleton that throws if
called too early. Validating at import removes the ordering rule instead of documenting it.

It is given no `envFilePath` either, and `ignoreEnvFile: true` in its place. `forRoot` cannot be the
loader when `env.ts` parses at import, which is before Nest starts. Left at its default it would also
read `<cwd>/.env` with dotenv a second time and write every key back into `process.env`, which is how
a stray file on a production host reaches the libraries that read it directly, such as `pg` and the
AWS SDK.

Two consumers cannot use a slice, both for the same reason — they run before the container exists:
`lib/observe` (its module and `instrument` hook must be decided while `app.module.ts` is evaluated)
and the `instrument` argument to `NestFactory.create`. Those read `env` directly. Everything else
goes through a slice, and nothing anywhere reaches for `process.env`.

## Request pipeline

```text
CORS -> /api/auth/* (better-auth, raw body) -> JSON body parser
     -> PUT /storage/upload and GET /storage/* (local provider only)
     -> /docs (Swagger UI) -> Nest router
     -> AuthGuard -> validation pipe (global) -> controller -> service
     -> RequestLoggingInterceptor -> HttpExceptionFilter
```

Only the JSON parser is re-enabled, so form-encoded bodies arrive unparsed; add
`app.useBodyParser('urlencoded')` next to it if a route ever needs them.

**`AuthGuard`** is registered as an `APP_GUARD`, so **every route is private by default**. It asks
better-auth for the session, attaches it to the request, and throws `401` when there is none. To open
a route up, mark it `@Public()`:

```ts
@Get()
@Public()
check() {
  return { status: 'ok' };
}
```

Inside a protected handler, `@Session()` gives you the better-auth session:

```ts
@Get('me')
me(@Session() session: AuthSession) {
  return this.usersService.toResponse(session.user);
}
```

There are no roles and no permissions. A session either exists or it does not; anything finer is a
second guard next to this one, not a change to it.

**The validation pipe** is registered globally and reads the schema off the parameter itself. Nest 12
carries a Standard Schema on `@Body()`, `@Query()` and `@Param()`, and a Zod 4 schema is one, so a
route declares its contract once:

```ts
@Post()
create(@Body({ schema: createPostSchema }) body: CreatePost) { … }
```

That single declaration does three things: the pipe validates and returns the parsed value with Zod's
defaults applied and unknown keys stripped, and the OpenAPI generator reads the same metadata to
document the request body — no `@ApiBody` needed. A parameter with no schema passes through
untouched, and custom decorators are skipped, so `@Session()` is never run through it.

`core/pipes/validation.pipe.ts` exists only to replace the built-in exception factory. The default
one throws a bare list of message strings, which the filter can only flatten into a single `message`;
ours keeps the shape every other error leaves in, so a client reads `ctx.validationErrors` and
nothing else:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid payload",
  "ctx": {
    "validationErrors": [{ "field": "tags.0", "message": "Invalid input: expected string" }]
  }
}
```

The pipe also strips `__proto__`, `prototype` and `constructor` from the payload before validating.

**`HttpExceptionFilter`** normalizes every error to one shape — `apiErrorSchema` in
`@monostack-kit/schemas`, so the API and every client read one definition — and no client has to
guess which layer threw:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid payload",
  "ctx": { "validationErrors": [{ "field": "title", "message": "Required" }] }
}
```

Anything that is not an `HttpException` is logged with its stack and answered with a bare `500` — an
internal error never leaks a message.

`ctx` is deliberately open. The envelope types `validationErrors` because the global pipe produces
that on any route with a schema, and leaves room for whatever else a route attaches. The filter is a
normalizer and cannot know that shape, so it type-checks the three envelope fields against
`ApiErrorBody` and passes `ctx` through untouched.

## Authentication

better-auth is mounted on the underlying Express instance at `/api/auth/*`, ahead of both the JSON
body parser and Nest's router. `mountAuthHandler` in `core/auth/auth.handler.ts` holds it, so
`main.ts` names no vendor and `lib/better-auth` is imported from exactly one folder:

```ts
const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
// ...
mountAuthHandler(app);
app.useBodyParser('json');
```

Two details are load-bearing. The app is created with `bodyParser: false` and the parser is turned
back on _after_ the mount, because better-auth reads the raw request stream and a parser that ran
first would have already consumed it. And the handler is registered with `expressApp.all(path, ...)`
rather than `app.use(path, ...)`, because `use` strips the prefix that better-auth routes on.

Configuration lives in `src/lib/better-auth/better-auth.factory.ts`: email and password only, cookie
sessions, `basePath` `/api/auth`, and `trustedOrigins: [WEB_URL]`. `advanced.database.generateId` is
`'uuid'` so ids stay real UUIDs and the shared `userSchema.id` can keep `z.uuid()`.

Every protected request costs one session lookup, and `secondaryStorage` is what decides where it
lands. better-auth writes the session to the cache when it is created and reads it from there
afterwards, so with `CACHE_PROVIDER=redis` a protected request answers out of Redis. A miss falls
back to Postgres and is served correctly, but it does not re-warm the entry — an emptied cache means
every request goes to the database until that session is created again.

`session.storeSessionInDatabase` and `verification.storeInDatabase` are both set to `true`, and
neither is the default. Handed a secondary storage, better-auth stops writing those rows to Postgres
altogether — it even drops `verifications` from the schema `pnpm auth:generate` emits. The cache
becomes the only copy, so losing it signs everyone out and voids every pending password reset.
Keeping the rows makes the cache a cache: a cold Redis costs one database read. It also keeps
`memory` usable in development, where `nest start --watch` restarts the process on every save.

Turning either off is a schema change, not just a config change — regenerate and migrate.

`session.cookieCache` is the next round trip to drop, at the price of revocation lagging by its
`maxAge` — still deliberately off while correctness matters more than the query.

The cookie defaults (`httpOnly`, `SameSite=Lax`, `secure` derived from `baseURL`) assume the web app
and the API share a site, which is what `localhost` and a single deployment domain give us. Split
them across different registrable domains and the session stops arriving: that needs
`advanced.defaultCookieAttributes` (`SameSite=None; Secure`) or `advanced.crossSubDomainCookies`.

Deliberately absent, each a plugin away when wanted: OTP, passkeys, social providers, email
verification and password reset. The first three of those now have a mailer to work with —
`EmailService` is global, so a `sendResetPassword` hook in the better-auth factory is the only piece
missing.

## Capabilities and providers

Email and object storage are **ports**: an abstract class in `core/<capability>` that the app codes
against, and one provider per implementation. The abstract class doubles as the injection token, so
there is no symbol, no interface-plus-token pair, and no registry:

```ts
// core/storage/storage.service.ts
export abstract class StorageService {
  abstract getUploadUrl(request: UploadRequest): Promise<UploadTarget>;
  abstract put(object: StoredObject): Promise<void>;
  abstract getUrl(key: string): Promise<string>;
  abstract delete(key: string): Promise<void>;
}
```

`getUploadUrl` is the one the port is shaped around, because S3 is what a deployment runs: the client
PUTs its bytes straight to the store and they never travel through the API. It grants one upload for
one key, one content type and one size, and returns the headers the client has to send back:

```ts
const target = await storage.getUploadUrl({
  key,
  contentType: file.type,
  contentLength: file.size,
});

await fetch(target.url, { method: 'PUT', body: file, headers: target.headers });
```

That call is identical whichever provider is configured. S3 signs both headers, so it rejects an
upload that changes its type or grows past the size it was granted — which is what bounds an
otherwise open write URL. `put` stays next to it for bytes the server itself produced, where a round
trip through a signed URL would buy nothing.

The module is the only place a provider is named. It reads its config slice and builds one:

```ts
providers: [
  { provide: StorageService, inject: [storageConfig.KEY], useFactory: createStorageService },
];
```

Providers are constructed by that factory rather than by the container, because only the module knows
which one to build — which is also why they take a plain options object instead of `@Inject`-ing a
slice. That keeps `lib/resend` and `lib/s3` plain classes with no Nest wiring of their own.

Both capabilities default to a provider that needs no credentials, so the API runs on `DATABASE_URL`
and `BETTER_AUTH_SECRET` alone:

| Capability | `*_PROVIDER`        | What the default does                                              |
| ---------- | ------------------- | ------------------------------------------------------------------ |
| Cache      | `memory` \| `redis` | keeps entries in this process, with lazy expiry                    |
| Email      | `log` \| `resend`   | writes the message to the logger and sends nothing                 |
| Storage    | `local` \| `s3`     | writes under `STORAGE_LOCAL_DIR`, served by this API at `/storage` |

Choosing a provider makes its credentials required — `env.schema.ts` refuses `EMAIL_PROVIDER=resend`
without `RESEND_API_KEY`, so a half-configured provider stops the process at startup instead of
failing on the first send. The module re-checks the same variables, but only to narrow them for the
compiler: a conditional requirement cannot be expressed in the static type.

`local` storage is a development convenience, and it is the provider that has to work for the port to
mean anything — a store that cannot accept a direct upload would make `getUploadUrl` an S3-only
method. It grants a single-use token, receives the PUT on `/storage/upload` and serves what it wrote
with `useStaticAssets`. The grant is spent on first use, so a leaked URL cannot be replayed, and the
body is cut off at the granted size rather than trusted to stop there — `Content-Length` is only the
client's word for it, and a client that lies has its connection dropped with nothing written.

Two consequences of it being a local provider rather than a store. Grants live in the process that
issued them, so a clustered API would hand out tokens one worker cannot honour — S3 signs statelessly
and does not care. And reads have no expiry and no access control, on a disk that does not survive a
container restart.

`s3` is what a deployment runs. Its endpoint is configurable, so R2, MinIO, Tigris and Backblaze B2
are the same provider with a different `S3_ENDPOINT`.

Keys are generated server-side, so `assertSafeStorageKey` treats a bad one as a bug and throws a
plain `Error`. It exists because the local provider maps keys onto real paths, where `..` is a
traversal rather than a literal object name.

Switching the cache to Redis locally is two variables, against the container `pnpm services:up`
already started:

```sh
CACHE_PROVIDER=redis
REDIS_URL=redis://localhost:6379
```

`CacheService` is the port better-auth's `secondaryStorage` is built on, and its surface exists
because better-auth needs all five of these — nothing here is a method waiting for a caller:

| Method                   | Why better-auth needs it                                |
| ------------------------ | ------------------------------------------------------- |
| `get` / `set` / `delete` | sessions, and anything else it caches                   |
| `getAndDelete`           | single-use tokens                                       |
| `increment`              | rate-limit counters, on a window fixed at its first hit |

`increment` is where the two providers stop being interchangeable in kind, only in effect. `memory`
never awaits between reading and writing, so a single event loop makes it exact. `redis` sends `INCR`
to the client `@keyv/redis` already holds — a plain integer Keyv never touches — which is what makes
a counter shared across instances correct rather than approximate. `getAndDelete` is the one
operation the Redis provider does not make atomic: Keyv owns the value encoding, so `GETDEL` would
return the envelope rather than the value, and two callers racing for the same single-use key can
both be served it.

**Adding a provider** is three steps: write the class in `lib/<vendor>` extending the port, add the
value to the `*_PROVIDER` enum and the variables it needs in `env.schema.ts` and `.env.example`, and
add the branch to the module's factory. Nothing under `api/` changes, and `depcruise` proves it.

## Observability

`@nestjs/observe` ships traces, runtime metrics and errors to
[observe.nestjs.com](https://observe.nestjs.com). `src/lib/observe/observe.factory.ts` holds the
whole integration, because `createObserveModule()` hands back two halves that only work as a pair:

```ts
const { ObserveModule, ObserveInstrument } = createObserveModule({ ... });
```

`ObserveModule.forRoot()` registers the agent in the module graph, and `ObserveInstrument` goes to
`NestFactory.create({ instrument })` — the SDK patches the framework before it serves its first
request, which a module is constructed too late to do. Keeping both behind one file is what stops
`app.module.ts` and `main.ts` from ever picking up a mismatched pair.

It stays off until `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` are both set, and then the module and
the instrumentation are left out of the graph entirely rather than registered with empty
credentials — the agent would otherwise POST every batch unauthenticated and log the rejection on
each flush, which is what a fresh checkout would do. Setting one without the other is a
misconfiguration, so `env.ts` refuses it at startup.

`sourceContext.sourceMaps` is the one default worth overriding: the shared ts config emits source
maps, so frames in the dashboard resolve back to the TypeScript rather than the emitted JavaScript.

Beyond that the config is the three required options. Three more are the obvious next reaches, and
each is a decision this app cannot make for a deployment it does not have yet:

| Option           | What it buys                                                                    |
| ---------------- | ------------------------------------------------------------------------------- |
| `forwardLogs`    | the interceptor's and the filter's output in the dashboard, redacted by default |
| `http.getUserId` | traces attributed to a user; `AuthGuard` already put the session on the request |
| `http.ignore`    | drops the `/health` traces a load balancer generates every few seconds          |

## API documentation

`@nestjs/swagger@12` serves Swagger UI at `/docs` and the document itself at `/docs-json`, in every
environment but production — publishing it there would hand out the list of protected routes for
free. Read it from a checkout instead.

There is no `class-validator` and no `createZodDto`, and neither is needed. Nest 12's OpenAPI package
reads [Standard Schema](https://standardschema.dev), and a Zod 4 schema is one, so the contract the
handler already uses is also what documents it:

```ts
@Get('me')
@ApiOkResponse({ description: 'The session user.', standardSchema: userSchema })
me(@Session() session: AuthSession): User { … }
```

Derive the return type from the schema and the two cannot drift; `health/health.schema.ts` exists so
that `GET /health` gets the same treatment as a route with a shared contract. Request bodies work the
same way from the other end — Nest 12 takes the schema on the parameter itself
(`@Body({ schema: createPostSchema })`), and the generator reads it from there.

**The 30 better-auth routes are in there too**, and not because Nest found them — it cannot, since
they are mounted on Express ahead of its router and carry no metadata to scan. They come from the
`openAPI()` plugin on the better-auth factory, which describes the instance's own routes.
`core/auth/auth.openapi.ts` fetches that description and reshapes it into something that can be
merged, which takes four steps and none of them are optional:

| Step                                                           | Why                                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| prefix every path with `AUTH_BASE_PATH`                        | the plugin emits them relative to the base path                                 |
| retag them `Auth`                                              | they all arrive as `Default`, which would sit oddly beside `Health` and `Users` |
| rename `User`, `Session`, `Account`, `Verification` to `Auth*` | they are the first names this API would pick for its own                        |
| rewrite `type: ['x', 'null']` to `nullable: true`              | the plugin emits 3.1, `@nestjs/swagger` emits 3.0                               |

That last one is the easy one to skip. Swagger UI renders a document carrying both dialects without
complaint, so the mismatch only surfaces later, in whatever reads `/docs-json` to generate a client.

The plugin is registered **only outside production**, through `describeRoutes` on the better-auth
config slice. It is not only a describer: it also mounts `GET /api/auth/open-api/generate-schema`,
and that route is part of the auth handler rather than of `/docs`, so the `isProduction` check
guarding Swagger would never have covered it. Leaving the plugin out entirely is what makes the
route return `404` in production instead of merely being unreachable through the UI. Its own Scalar
reference page is turned off in both cases — one OpenAPI surface is the point, and a second would
load from a CDN.

That the plugin is absent in production is also why `setupSwagger` can call
`generateOpenAPISchema()` without a guard: both are conditioned on the same flag, and `main.ts`
already skips Swagger there.

One thing the generator cannot work out on its own:

- **`AuthGuard` makes every route private and the document does not know it.** A protected controller
  carries `@ApiCookieAuth()` and `@ApiUnauthorizedResponse()` at class level. Once that repeats
  across more than a handful of controllers, say it once instead: a global `addSecurityRequirements`
  on the builder, plus `@Public()` also emitting `ApiSecurity({})` for the routes it opens up.

Response schemas are inlined per operation rather than collected under `components.schemas`, which is
what Zod emits for a root object. Named components need a Zod registry, and are worth setting up once
several routes return the same shape.

## Database workflow

```sh
createdb monostack_kit
pnpm --filter @monostack-kit/api db:migrate
```

`DatabaseModule` is global and provides `DatabaseService`, which owns one `pg.Pool` and the Drizzle
client, and closes the pool on shutdown. Inject `DatabaseService` and read `.db`. The service is named
for the role, not the library — `drizzle.factory.ts` beside it is the only file that names the ORM,
so swapping it would not ripple through every consumer.

`src/database/schema/auth.ts` is **generated** by `pnpm auth:generate`, which runs the better-auth
CLI against `better-auth.generator.ts` — a copy of the auth config built without a database, since
the CLI only reads the option shape. Edit the factory, regenerate, run `pnpm format` (the CLI formats
with its own Prettier defaults, not this repo's), then `db:generate` a migration and `db:migrate` it. The CLI is run through `pnpm dlx` rather than installed: it pulls in a Prisma client,
a SQLite driver and Babel, none of which this app has any use for. Keep its pinned version in step
with the `better-auth` dependency — a CLI a few minors behind generates a table that is missing
columns the running library expects.

The generated tables use `timestamp` without a time zone, so the process's local zone decides how
those values are read back: run the API with `TZ=UTC` everywhere, or move the columns to
`timestamptz` before product tables land and inherit the same choice.

Product tables go beside the domain that owns them (`src/api/<domain>/<domain>.schema.ts`) and get
re-exported from `src/database/schema/index.ts`, which is the single file `drizzle.config.ts` reads.

## Domain layout

`src/api/<domain>/` splits by responsibility, one role per file, named after it. Only two of these
roles exist today; the rest are the growth path, and the point of naming them now is that nobody has
to invent a place to put the third kind of code.

| File              | Responsibility                                                             | Present |
| ----------------- | -------------------------------------------------------------------------- | ------- |
| `*.controller.ts` | routing and parameter binding only                                         | yes     |
| `*.service.ts`    | the use case: orchestrates the files below, holds no SQL and no arithmetic | yes     |
| `*.loader.ts`     | every read and write for its tables; one loader owns a table               | no      |
| `*.calculator.ts` | pure domain math over already-loaded rows                                  | no      |
| `*.presenter.ts`  | shapes computed values into the response contract                          | no      |
| `*.mapper.ts`     | row to domain conversion, dependency-free                                  | no      |
| `*.validator.ts`  | the domain's guard clauses and the exceptions they raise                   | no      |
| `shared/`         | seams used by several sub-features of one domain                           | no      |

Split a domain into sub-folders (`posts/`, `tags/`) once it carries more than one use case; each keeps
its own controller/service set and shares through `shared/`. Helpers holding domain logic are
`@Injectable()` services registered in the module, not a module of exported free functions — one
instance, one place to test, one place to change.

`UsersService` shows where the wire boundary sits. better-auth hands back `Date` objects and a wider
user record than the apps agreed on, so `toResponse` narrows it and parses it through `userSchema`
from `@monostack-kit/schemas`. That parse happens once, on the way out, which is what lets the web app
call `userSchema.parse(await response.json())` on the same contract.

## Deliberately left out

- **`nestjs-zod`**: overtaken rather than blocked. It used to be the way to get a global pipe and
  schema metadata on a DTO; Nest 12 takes the schema on the parameter and ships
  `StandardSchemaValidationPipe` to enforce it, which is both of those without the dependency — and
  without the `^11` peer ceiling that rules it out here anyway.
- **`@thallesp/nestjs-better-auth`** caps its `@nestjs/common` peer at `^11`, and this app runs
  Nest 12. The mount in `main.ts` is six lines.
- **Prisma, and Prisma 8 in particular.** Checked against `prisma@8.0.0-rc.12`,
  `@prisma/client@7.10.0` and `better-auth@1.7.1`. Two things block it, and the second is the real
  one. Prisma 8 has no final release on npm — the CLI's `latest` tag is still an `rc`, and
  `@prisma/client` has no 8.x at all, because Prisma 8 emits a generated client into the project
  instead of shipping one. More importantly, `@better-auth/prisma-adapter` (newest: 1.7.1) caps both
  `prisma` and `@prisma/client` at `^5 || ^6 || ^7` _and_ is written against per-model delegates —
  `prisma.user.findFirst(...)` — which Prisma 8 replaced with a chained API
  (`db.orm.public.User.where({ … }).all()`). Overriding the peer range would not help: the methods
  the adapter calls do not exist. Since better-auth owns the auth tables, nothing here can move to
  Prisma 8 until that adapter does. Revisit when `@better-auth/prisma-adapter` widens its peer range
  and drops the delegate calls. Prisma **7** is a supported alternative today if the ORM matters more
  than the version — it is GA, inside better-auth's range, and carries a twelve-month support window.
- **No e2e tests.** The suite is unit-only, because CI runs it with no database and no network. The
  filter, the pipe and the users serializer are covered; framework wiring is verified by hand.
- **No versioning, no rate limiting, no health check on the database.** `GET /health` answers for
  the process, not for Postgres.
- **Uploads are signed PUTs, not POST policies.** apamea uses `createPresignedPost`, whose `fields`
  can carry a `content-length-range` and let one URL cover a range of sizes. A signed PUT binds the
  exact size instead, which is enough here and needs no multipart parsing on the receiving end — the
  `local` provider pipes the raw request stream to disk. Switch to POST policies when uploads need a
  size range or extra conditions.
- **No error taxonomy and no send timeout on email.** A provider failure throws, and the caller
  decides. apamea splits transient from permanent (`EmailDeliveryError.transient`) and races the send
  against ten seconds, because sign-in blocks on it; nothing here blocks on an email yet, and one
  caller is not enough to design the shape from.
- **No React email templates.** `EmailMessage` carries `html` and `text`, so `@react-email/render`
  and a `templates/` folder are additive when a real message exists to render.
- **No read-through helper on the cache.** `getOrSet(key, load)` — with in-flight de-duplication so a
  burst of concurrent misses runs `load` once — is the method a domain actually wants, and the one
  apamea's `MarketCache.resolve` exists to provide. It is left out because every method on
  `CacheService` today has a caller in better-auth and that one would have none.
- **`@aws-sdk/client-s3` is installed even on the `local` provider.** A static import is what keeps
  the S3 provider an ordinary class; a dynamic `import()` in its constructor would drop the cost for
  local runs, and is the change to make if the install size ever matters more than that.
