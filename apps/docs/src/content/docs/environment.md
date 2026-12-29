---
title: 'Environment variables'
description: 'What each app reads, which values a deployed app must have, and what stops it from starting.'
section: 'Deployment'
order: 2
---

Each app lists its variables in its own `.env.example`, with a comment on every one. Locally you
copy that file to `.env`, or let the scaffolder do it. A deployed app gets its values from your
hosting provider instead.

The API, web and mobile apps check their variables with a Zod schema as they start. A bad value stops
the app and names the variable:

```text
Error: Invalid environment variables:
✖ Too small: expected string to have >=32 characters
  → at BETTER_AUTH_SECRET
```

## When each app reads them

| App    | Prefix         | Read                           | To change a value      |
| ------ | -------------- | ------------------------------ | ---------------------- |
| API    | none           | when the process starts        | restart the API        |
| Web    | `VITE_`        | when the app is built          | build and deploy again |
| Mobile | `EXPO_PUBLIC_` | when the JavaScript is bundled | bundle again           |

Everything with a `VITE_` or `EXPO_PUBLIC_` prefix ends up in files people download. Never put a
secret there.

## The API

### Required

The API does not start without these:

| Variable                                   | In production                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------- |
| `DATABASE_URL`                             | your Postgres connection string                                           |
| `API_PUBLIC_URL`                           | the public address of the API, such as `https://api.example.com`, no path |
| `BETTER_AUTH_SECRET`                       | at least 32 random characters, a different one for each environment       |
| `TRUSTED_ORIGINS`                          | the addresses of your apps, separated by commas                           |
| `S3_BUCKET`, `S3_REGION`                   | your bucket and its region                                                |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | a key that can list, read, write and delete files in that bucket          |

Generate the secret with:

```sh
openssl rand -base64 32
```

Keep it stable. It signs the session cookies and encrypts queued emails and two-step verification
secrets, so changing it signs everyone out, drops the emails still waiting to be sent and leaves
people with two-step verification unable to use their authenticator app.

`TRUSTED_ORIGINS` decides which apps may call the API from a browser. List the web app's address,
then the ones you use of `tauri://localhost` and `http://tauri.localhost` for the desktop app and
your mobile app's scheme, such as `my-app://`. An address missing from the list shows up in the
browser as a CORS error.

### Set these for a real deployment

The API starts without them, with a default meant for development:

| Variable                       | Default       | Why you want it                                               |
| ------------------------------ | ------------- | ------------------------------------------------------------- |
| `NODE_ENV`                     | `development` | must be `production`; the Docker image sets it for you        |
| `EMAIL_PROVIDER`               | `log`         | `log` sends nothing; `resend` delivers for real               |
| `EMAIL_FROM`, `RESEND_API_KEY` | none          | required once `EMAIL_PROVIDER=resend`                         |
| `TRUSTED_PROXIES`              | none          | the address of the proxy or load balancer in front of the API |
| `CACHE_PROVIDER`               | `memory`      | `redis` once you run more than one copy of the API            |
| `REDIS_URL`                    | none          | required once `CACHE_PROVIDER=redis`                          |

`TRUSTED_PROXIES` is easy to forget because nothing fails without it. The API then sees every
visitor as the proxy, and they all share one rate limit of 100 requests a minute. It takes IP
addresses, CIDR ranges such as `10.0.0.0/8`, or `loopback`.

`NODE_ENV=production` changes a few things at once: `.env` is no longer read, logs become JSON with
passwords and tokens removed, the API reference at `/docs` is switched off, sign-in routes are rate
limited, and browsers are told to use HTTPS only.

### Optional

| Variable                                             | Default                                     | What it changes                                                     |
| ---------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------- |
| `PORT`                                               | `3000`                                      | the port the API listens on                                         |
| `S3_ENDPOINT`                                        | none, which means AWS                       | the address of another S3-compatible store, such as R2              |
| `API_DOCS`                                           | on in development, off in production        | `true` publishes the API reference at `/docs`                       |
| `AUTH_METHODS`                                       | `password,email-code,passkey,two-factor`    | the ways people can sign in                                         |
| `AUTH_EMAIL_VERIFICATION`                            | `optional`                                  | `off`, `optional` or `required`                                     |
| `AUTH_PASSKEY_RP_ID`                                 | the host of the first web address you trust | the domain passkeys belong to                                       |
| `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET` | none                                        | turn on signing in with Google; set both or neither                 |
| `AUTH_APPLE_*`                                       | none                                        | the same for Apple, which takes [four values](/docs/sign-in/#apple) |
| `AUTH_GITHUB_CLIENT_ID`, `AUTH_GITHUB_CLIENT_SECRET` | none                                        | the same for GitHub                                                 |
| `OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`              | none                                        | turn on NestJS Observe; set both or neither                         |

Decide on `AUTH_PASSKEY_RP_ID` before anyone creates a passkey. With the web app at
`app.example.com`, the default ties passkeys to that exact host. Setting `example.com` lets you move
the app to another subdomain later. Changing it afterwards makes every existing passkey useless.

### Combinations it refuses

Some values are fine alone and wrong together, and the API refuses to start on those too:

- In production, `EMAIL_PROVIDER=log` when signing in depends on an email: `password` is missing from
  `AUTH_METHODS`, or `AUTH_EMAIL_VERIFICATION` is `required`.
- `AUTH_METHODS` with nothing a new person can sign up with, or `two-factor` without `password`.
- A passkey domain that matches none of the web addresses in `TRUSTED_ORIGINS`.

## The web app

| Variable           | Needed for        | Value                                                               |
| ------------------ | ----------------- | ------------------------------------------------------------------- |
| `VITE_API_URL`     | every build       | the same address as `API_PUBLIC_URL`                                |
| `VITE_STORAGE_URL` | production builds | where the browser uploads files                                     |
| `VITE_WEB_URL`     | desktop builds    | the web app's address, for the links the desktop app puts in emails |

On AWS, `VITE_STORAGE_URL` is `https://<bucket>.s3.<region>.amazonaws.com`. With another store it is
the same address as `S3_ENDPOINT`. The build writes it into the page's Content-Security-Policy, so a
wrong value makes the browser block every upload.

## The mobile app

`EXPO_PUBLIC_API_URL` is the only one: the API's address. Without it the app falls back to
`http://localhost:3000`, so a release build with the variable missing starts and reaches nothing. On a physical phone, `localhost` is the
phone itself, so use your computer's address on the local network during development.

## The showcase

It reads no variables. Its public address is the `SITE_URL` constant in
`apps/showcase/src/lib/site.constants.ts`. Set it before the first deploy, because the sitemap and
the links between languages are built from it.

## Add a variable

1. Add it to the app's schema: `apps/api/src/config/env.schema.ts`, `apps/web/src/lib/env.ts` or
   `apps/mobile/src/lib/env.schema.ts`.
2. Document it in that app's `.env.example`. For the API, a test fails if you forget.
3. In the API, expose it through a config slice in `src/config/configs/` and inject that slice into
   the service that needs it.

Reading `process.env` or `import.meta.env` anywhere else fails lint, so a variable cannot skip the
check. A new `VITE_` variable also goes in the `env` list of `turbo.json`, beside the others, and in
`apps/web/Dockerfile` as another `ARG` and `ENV` pair, or the image is built without it.
