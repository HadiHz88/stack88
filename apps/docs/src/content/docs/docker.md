---
title: 'Docker'
description: 'What Docker runs on your machine, and the two production images the repository builds.'
section: 'Deployment'
order: 1
---

Docker has two jobs here. On your machine it runs the services the API depends on. For production
it packages the API and the web app as images. The apps themselves run without it in development,
and so do the tests behind `pnpm check`.

## Local services

`compose.yaml` at the root describes everything the API needs next to it:

```sh
pnpm services:up
```

| Service  | Address          | What it is for                                                     |
| -------- | ---------------- | ------------------------------------------------------------------ |
| Postgres | `localhost:5432` | the database, `stack88_db` in the template                         |
| Redis    | `localhost:6379` | the shared cache, used once you set `CACHE_PROVIDER=redis`         |
| RustFS   | `localhost:9000` | file storage that speaks the S3 API, with a console on port `9001` |

The command returns once all three answer and the storage bucket exists, so the next command can
rely on them. `apps/api/.env.example` already points at these addresses.

RustFS is there so uploads behave the same everywhere. The API signs an S3 upload and the browser
sends the file straight to the bucket, in development as in production. The bucket gets its
cross-origin rules from `docker/storage-cors.json`, the file you will adapt for the real one.

The passwords in `compose.yaml` are development passwords, so the ports are open to your own
machine only and not to your network. Do not deploy this file.

### Stop, reset, inspect

| Command               | What it does                                            |
| --------------------- | ------------------------------------------------------- |
| `pnpm services:down`  | stops the services and keeps the database and the files |
| `pnpm services:reset` | stops them and deletes both, for a clean start          |
| `pnpm services:logs`  | follows the logs of all three                           |

After a reset, run `pnpm services:up` and `pnpm --filter @my-app/api db:migrate` again.

### If a port is taken

`services:up` fails with `port is already allocated` when another project's services, or a Postgres
or Redis of your own, hold one of these ports. Stop the other one, or change the port on the
left-hand side in `compose.yaml` and the address everywhere it is used:

| Service  | Address to change                                                       |
| -------- | ----------------------------------------------------------------------- |
| Postgres | `DATABASE_URL` in `apps/api/.env`                                       |
| Redis    | `REDIS_URL` in `apps/api/.env`, if you set it                           |
| RustFS   | `S3_ENDPOINT` in `apps/api/.env`, `VITE_STORAGE_URL` in `apps/web/.env` |

`pnpm test:integration` reads its own addresses from `apps/api/vitest.config.ts`. Change them there
too, or the tests connect to whatever is listening on the default ports.

## The API image

Build it from the root of the repository, because it needs the shared packages as well as the app:

```sh
docker build -f apps/api/Dockerfile -t my-app-api .
```

The build has three steps. Turborepo first cuts the repository down to the API and the packages it
uses, so editing the web app does not reinstall the API's dependencies. pnpm then installs and
builds that part. The final image receives only the compiled code, the production dependencies and
the database migrations.

What you get:

- It runs as the unprivileged `node` user, in UTC, with `NODE_ENV=production`.
- It listens on port `3000`, or on `PORT` if you set it.
- Docker checks `/health` every 30 seconds.
- It contains no configuration. Every variable is given when the container starts, so one image
  serves staging and production.
- The same image applies the migrations, with `node dist/database/migrate.js`, and
  [makes the first admin](/docs/deploying/#7-create-the-first-admin).

CI builds this image and the web image on every pull request, so a change that breaks a Dockerfile
fails there rather than on the day you deploy. It also opens them in a browser: see
[A test in a real browser](/docs/quality-gate/#a-test-in-a-real-browser).

## The web image

The web app is a set of static files. Its image builds them and serves them with nginx on port `80`:

```sh
docker build -f apps/web/Dockerfile \
  --build-arg VITE_API_URL=https://api.example.com \
  --build-arg VITE_STORAGE_URL=https://my-bucket.s3.eu-west-3.amazonaws.com \
  -t my-app-web .
```

These two addresses are written into the files during the build, so they are build arguments and
not container variables. Changing one means building again, and each environment needs its own
image. A build without them stops with a message naming the one that is missing.

`apps/web/nginx.conf` sends every unknown path to `index.html`, so a deep link or a page refresh
works. It also caches the hashed files in `/assets/` for a year and sets the security headers.

nginx is one option, not a requirement. `pnpm build` writes the same files to `apps/web/dist`, and
any static host that can fall back to `index.html` will serve them.

## What has no image

The showcase is a static site: `apps/showcase/dist` goes to any static host. The mobile and desktop
apps are installed on people's devices, so there is nothing to run on a server.

Next, [Environment variables](/docs/environment/) lists what each app needs, and
[Deploying](/docs/deploying/) puts the pieces in order.
