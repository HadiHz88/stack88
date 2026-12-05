# @stack88/website

The template's own site, served at `https://stack88.hadihz.me`: the landing page, the changelog and
the privacy policy, in `en` (unprefixed), `fr` and `ar` (right to left). It is built exactly like
`apps/showcase` — Astro 7, `astro-localized-routes`, Paraglide JS, `@stack88/tailwind-config` — so
read [its README](../showcase/README.md) for the i18n rules, translated routes and SEO; this file
covers only what differs.

One difference runs through every file: the path alias is `~/*`, not `$/*`. dependency-cruiser
resolves all apps through one `tsconfig.depcruise.json`, and the website's files share their names
with the showcase's, so one alias for both would resolve website imports into the showcase.

`create-stack88` deletes this workspace, and every root config line that names it, from the projects
it creates (`tooling/create/src/transforms/template-only.transform.ts`).

```sh
pnpm --filter @stack88/website dev        # http://localhost:4322
pnpm --filter @stack88/website build      # -> dist/
pnpm --filter @stack88/website typecheck  # astro check
pnpm --filter @stack88/website test       # vitest
pnpm --filter @stack88/website run clean  # dist, .astro, generated output, inlang cache
```

## Layout

```text
src/
  i18n/                      as in the showcase: locales, routes, getMessages, catalogs
                             (common, home, changelog, privacy, errors)
  content.config.ts          legal (markdown per locale) and changelog (the repository CHANGELOG.md)
  content/legal/{en,fr,ar}/  privacy.md
  features/home/             home.constants.ts (the tree, flow, check steps, language samples)
                             and the landing page sections in components/
  features/changelog/        the loader that reads ../../CHANGELOG.md
  features/legal/            legal.schema.ts, legal.data.ts
  components/                Seo, SiteHeader, SiteFooter, LocaleSwitcher, BrandMark, PageHeader,
                             Prose, ArrowIcon
  pages/                     index, changelog, privacy, 404 and robots.txt
```

## Static only

The site ships no JavaScript. `@astrojs/react` is here only so the Phosphor icons from
`@stack88/ui/icons` and the `buttonVariants` / `linkVariants` recipes render at build time; no
component takes a `client:*` directive, and `src/static-only.spec.ts` fails the run if one does. The
integration still writes its client runtime to `dist/_astro/`, but no page references it.

## Changelog

release-please writes `CHANGELOG.md` at the repository root on every release, and the `changelog`
collection reads it at build time: a release redeploys the site with its notes, with no API call.
Until the first release the file does not exist and the page shows an empty state linking to the
commit history. The notes stay in English on every locale (`lang="en"`, `dir="ltr"`); the page says
so in French and Arabic.

The loader reads the file once per build or dev start. Restart `dev` to see an edited changelog.

## Deploying

Cloudflare Pages, with DNS left in Route 53:

1. Create a Pages project from the GitHub repository with the production branch `master`, the build
   command `pnpm exec turbo run build --filter=@stack88/website` and the output directory
   `apps/website/dist`.
2. Add `stack88.hadihz.me` as a custom domain on the project, then create the record it asks for in
   the `hadihz.me` hosted zone: a `CNAME` from `stack88` to `<project>.pages.dev`.

Pages serves the `404.html` nearest the missing path, so `/fr/…` and `/ar/…` get their own error
page (the `localized-404-files` step in `astro.config.mjs` puts them there).
