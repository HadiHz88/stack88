---
title: 'Deploying'
description: 'Take the API and the web app to production, in order, on the hosting you choose.'
section: 'Deployment'
order: 3
---

stack88 does not pick a hosting provider for you. The API is a Docker image, the web app and the
showcase are static files, and the rest is services you can rent anywhere. This page gives the order
to do things in and the settings that are easy to miss.

## What you need

- **Postgres.** 17 is the version development and CI use.
- **An S3 bucket**, on AWS or any store that speaks the S3 API, such as Cloudflare R2.
- **A host for containers**, to run the API.
- **A static host or a second container**, for the web app.
- **A Resend account**, to send real email.
- **Redis**, once you run more than one copy of the API.

## 1. Choose the addresses

Put the web app and the API on the same domain, on two subdomains:

```text
https://app.example.com    the web app
https://api.example.com    the API
```

This one matters. The browser keeps people signed in with a cookie from the API, and it only sends
that cookie when both addresses share a domain you own. With `my-app.com` and `my-api.net`, signing
in appears to work and the next request is anonymous. The free subdomains hosting providers hand
out usually count as separate domains too, so set up your own domain before you test sign-in.

Both need HTTPS. The containers speak plain HTTP, so your host or a proxy in front of them holds the
certificate.

## 2. Prepare the bucket

The browser uploads files straight to the bucket, so the bucket has to accept requests from the web
app. Copy `docker/storage-cors.json`, replace the origins with yours, and apply it:

```sh
aws s3api put-bucket-cors --bucket my-bucket --cors-configuration file://storage-cors.production.json
```

Give each environment its own bucket. Every night the API deletes uploaded images over a day old that
its database does not know, so staging and production sharing a bucket would delete each other's files.

The bucket can stay private: people see images through the API, never from the bucket directly.

## 3. Set the variables

[Environment variables](/docs/environment/) explains each one. A typical production API has these:

```sh
API_PUBLIC_URL=https://api.example.com
DATABASE_URL=postgresql://user:password@host:5432/my_app
BETTER_AUTH_SECRET=<openssl rand -base64 32>
TRUSTED_ORIGINS=https://app.example.com
TRUSTED_PROXIES=10.0.0.0/8
S3_BUCKET=my-bucket
S3_REGION=eu-west-3
S3_ACCESS_KEY_ID=<key>
S3_SECRET_ACCESS_KEY=<secret>
EMAIL_PROVIDER=resend
EMAIL_FROM=hello@example.com
RESEND_API_KEY=<key>
```

Keep them in your host's secret store, not in the image or the repository. `TRUSTED_PROXIES` is the
network your host's load balancer calls the API from; its documentation gives the range.

## 4. Apply the migrations

The API does not change the database when it starts. Run the migrations from the same image, before
the new version takes traffic:

```sh
docker run --rm -e DATABASE_URL="$DATABASE_URL" my-app-api node dist/database/migrate.js
```

`DATABASE_URL` is the only variable this command needs. Most hosts call this step a release command
or a pre-deploy job. Run it once per deploy, not once per copy of the API.

It creates your tables and the ones that hold queued email, which live in a schema of their own. The
database user therefore needs the `CREATE` privilege on the database.

The old version keeps running while the migrations apply, so it has to work with the new tables. Add
a column in one deploy and remove the old one in a later deploy.

## 5. Start the API

```sh
docker run -d -p 3000:3000 --env-file api.env my-app-api
```

Then ask it how it is:

```sh
curl https://api.example.com/health
```

It has two health addresses, for two different questions:

| Address        | Question                         | Use it to decide           |
| -------------- | -------------------------------- | -------------------------- |
| `/health`      | can it reach Postgres and Redis? | whether to send it traffic |
| `/health/live` | is the process answering?        | whether to restart it      |

Point a restart rule at `/health/live`. With `/health`, a short database outage would restart every
copy of an API that was fine. The image's own Docker check uses `/health`, so override it if your
host restarts containers that Docker reports as unhealthy.

When the host stops a container, the API finishes the requests it is working on and refuses new ones
with a `503`.

### Without Docker

Any machine with Node 26 can run the build directly. Put the variables in
`apps/api/.env.production.local`, which Git ignores:

```sh
pnpm install --frozen-lockfile
pnpm exec turbo run build --filter=@my-app/api
pnpm --filter @my-app/api db:migrate:prod
pnpm --filter @my-app/api start
```

`start` reads that file; `db:migrate:prod` does not, so set `DATABASE_URL` in the shell for it.

## 6. Publish the web app

Build it with the two production addresses, as an image or as files:

```sh
VITE_API_URL=https://api.example.com \
VITE_STORAGE_URL=https://my-bucket.s3.eu-west-3.amazonaws.com \
pnpm exec turbo run build --filter=@my-app/web
```

Upload `apps/web/dist` to a static host and make it answer unknown paths with `index.html`.
Otherwise the home page works and refreshing any other page gives a 404. The
[web image](/docs/docker/#the-web-image) already does this.

## 7. Create the first admin

Everyone signs up as a regular user, and only an admin can promote someone else. Sign up in the web
app, then promote yourself with a command from the same image:

```sh
docker run --rm -e DATABASE_URL="$DATABASE_URL" my-app-api node dist/database/make-admin.js you@example.com
```

`DATABASE_URL` is the only variable it needs. If your host gives you a shell in the running container,
`node dist/database/make-admin.js you@example.com` is enough there. Without Docker, use
`pnpm --filter @my-app/api db:make-admin you@example.com`, with `DATABASE_URL` set in the shell.

The command warns you when the account never verified its address. Anyone can sign up with an address
that is not theirs, so check that the account is yours.

Sign out and back in to pick up the new role.

## Check it works

1. Open the web app, sign up, then refresh the page. You should still be signed in.
2. Ask for a password reset and wait for the email.
3. Upload a profile picture.
4. Open a page other than the home page and refresh it.

| What you see                                    | Look at                                                  |
| ----------------------------------------------- | -------------------------------------------------------- |
| The container stops at once                     | its logs, which name the variable that is wrong          |
| It stops after starting, over the outbox schema | the migrations, which have not run                       |
| CORS errors in the browser                      | `TRUSTED_ORIGINS`                                        |
| Signed out after every refresh                  | the two addresses, which must share a domain             |
| Uploads fail                                    | the bucket's CORS rules, then `VITE_STORAGE_URL`         |
| Emails never arrive                             | `EMAIL_PROVIDER`, then the domain you verified in Resend |
| "Too many requests" with few visitors           | `TRUSTED_PROXIES`                                        |

## Run more than one copy

Set `CACHE_PROVIDER=redis` and `REDIS_URL` first. All copies then share cached sessions and the
sign-in rate limits. Redis holds nothing you cannot lose: sessions are also in Postgres, so emptying
it signs nobody out.

Scheduled jobs and queued emails need no setup. The copies coordinate through Postgres, so a nightly
job runs on one of them, and an email left behind by a copy that crashed is picked up by another.

One limit stays separate per copy: the general one of 100 requests a minute. Three copies allow up
to three times that. Give the throttler a Redis store in `app.module.ts` if you need an exact
number.

## The other apps

**The showcase.** Set `SITE_URL` in `apps/showcase/src/lib/site.constants.ts`, build, and upload
`apps/showcase/dist` to a static host. The
[showcase README](https://github.com/HadiHz88/stack88/blob/master/apps/showcase/README.md#deploying)
explains how each host serves the translated 404 pages.

**The desktop app.** `pnpm --filter @my-app/web desktop:build` makes the installer for the system it
runs on. It needs all three `VITE_` variables, and its own origins in the API's `TRUSTED_ORIGINS`.

**The mobile app.** The template has no store builds yet. Adding EAS, Expo's build service, needs an
Expo account and your signing credentials.

**Infrastructure as code.** `infra` is an empty Pulumi program: a place to describe your servers,
with none described. Nothing in the template deploys on its own, and CI only builds and tests.
