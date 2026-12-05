# @stack88/website

The template's own site, served at `https://stack88.hadihz.me`: the landing page, the docs, the
changelog and the privacy policy, in `en` (unprefixed), `fr` and `ar` (right to left). The docs
are English only. It is built exactly like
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
                             (common, home, docs, changelog, privacy, errors)
  content.config.ts          docs, legal (markdown per locale) and changelog (the repository
                             CHANGELOG.md)
  content/docs/              one markdown file per docs page, English only
  content/legal/{en,fr,ar}/  privacy.md
  features/home/             home.constants.ts (the tree, flow, check steps, language samples)
                             and the landing page sections in components/
  features/docs/             docs.schema.ts, docs.data.ts, docs.utils.ts (order, groups, paths),
                             components/ (DocsPage, DocsSidebar, DocsNav, DocsToc, DocsPager)
  features/changelog/        the loader that reads ../../CHANGELOG.md
  features/legal/            legal.schema.ts, legal.data.ts
  components/                Seo, SiteHeader, SiteFooter, LocaleSwitcher, BrandMark, PageHeader,
                             Prose, ArrowIcon, CodeCopy
  lib/                       shiki.options.ts (theme and code frames), site constants, dates
  pages/                     index, docs/[...slug], changelog, privacy, 404 and robots.txt
```

## Static only

The site ships no framework runtime. `@astrojs/react` is here only so the Phosphor icons from
`@stack88/ui/icons` and the `buttonVariants` / `linkVariants` recipes render at build time; no
component takes a `client:*` directive, and `src/static-only.spec.ts` fails the run if one does. The
integration still writes its client runtime to `dist/_astro/`, but no page references it.

The one script is `CodeCopy.astro`, which docs pages load: it reveals the copy button on each code
block and copies the block's text. The buttons are rendered `hidden`, so a page without the script
never shows one that does nothing.

## Docs

One markdown file in `src/content/docs/` is one page, at `/docs/<file name>/`; `index.md` is
`/docs/`. The frontmatter places it in the sidebar:

```yaml
title: 'Shared contracts'
description: 'One line under the title, and the meta description.'
section: 'Guides' # one of DOCS_SECTIONS in features/docs/docs.constants.ts
order: 1 # position within the section; previous and next follow the same order
```

The table of contents lists the page's `##` and `###` headings. A fenced block's caption shows its
language, or a file name given as `title`: ` ```ts title="apps/api/src/main.ts" `. Code colours come
from role tokens in `src/lib/shiki.options.ts`, so they follow the theme.

The docs exist in English alone: `missingRouteBehavior` in `astro.config.mjs` skips the French and
Arabic copies of every route under `ENGLISH_ONLY_ROUTE_PREFIX`, so `/fr/docs/` is a 404, the header
links every locale to `/docs/` with `hreflang="en"`, and the language switcher on a docs page leads
to the other locales' home pages. Translating them means adding the locale's copies of the markdown
and dropping the prefix.

Headings have ids but no self-links; a small rehype plugin after Astro's heading ids is the upgrade
path if readers ask for them.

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
