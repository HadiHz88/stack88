# @stack88/showcase

Astro 7 static site. English at the root and every other locale under `/<locale>`, routes localized by `astro-localized-routes`, translations compiled by Paraglide JS, and one
localized content collection. Tailwind v4
through `@stack88/tailwind-config`, in the same visual language as the web app.

```sh
pnpm --filter @stack88/showcase dev        # http://localhost:4321
pnpm --filter @stack88/showcase build      # -> dist/
pnpm --filter @stack88/showcase typecheck  # astro check
pnpm --filter @stack88/showcase test       # vitest
pnpm --filter @stack88/showcase run clean  # dist, .astro, generated output, inlang cache
```

`run` is required for `clean` only: pnpm 12 has a built-in `clean` command that shadows the script
under a filter.

No env vars. There is no `.env.example` because nothing here reads the environment. The deployed
origin is a constant, `SITE_URL` in `src/lib/site.constants.ts`: set it before the first deploy (see
[SEO](#seo)).

## Layout

```text
astro.config.mjs             astro-localized-routes, tailwind + paraglide vite plugins
public/favicon.svg           the tab icon
project.inlang/settings.json inlang project: locales and the catalog path pattern
vitest.config.ts             Astro's `getViteConfig`, so tests resolve the same aliases as a build
src/
  i18n/
    i18n.constants.ts        SHOWCASE_LOCALES, DEFAULT_SHOWCASE_LOCALE, LOCALE_NAMES -- source of truth
    i18n.types.ts            Locale and Messages types
    i18n.utils.ts            localeFromRoutePattern (for getStaticPaths)
    messages.utils.ts        getMessages(locale): the catalogue bound to one locale
    routes.constants.ts      LOCALIZED_ROUTES: the translated paths, read by astro.config.mjs
    translations/<locale>/   namespaced JSON catalogs (common, errors, home, posts)
  .generated/paraglide/      compiled messages -- gitignored, written by the Paraglide Vite plugin
  content.config.ts          the collection manifest
  content/posts/<locale>/    sample markdown; locale is the first path segment
  features/posts/            posts.schema.ts, posts.data.ts, posts.types.ts, components/{PostCard,PostPage}.astro
  lib/                       content.utils.ts, date.*.ts, site.constants.ts (SITE_URL)
  layouts/RootLayout.astro   html shell (lang, dir, Seo head) around SiteHeader
  components/                cross-feature pieces: Seo, SiteHeader, LocaleSwitcher, ArrowIcon
  pages/                     index, posts/[slug] and 404, once each (the integration adds the
                             locales), and the robots.txt endpoint
  styles/global.css          tailwind entry
```

`features/<domain>/` owns everything about one domain: `<domain>.schema.ts` (the zod shape),
`<domain>.data.ts` (collection reads), `<domain>.types.ts`, `components/`. `lib/` holds
cross-feature helpers, `components/` holds components shared across features, `layouts/` the html
shells. Tests are colocated beside source as `*.spec.ts`.

## Path alias

`$/*` maps to `./src/*` (`tsconfig.json`; Astro honors tsconfig paths). Use it for every
cross-folder import; keep relative `./` imports strictly for siblings in the same folder.
`$paraglide/*` maps to `./src/.generated/paraglide/*` and is only for the generated output.

## Internationalization

`src/i18n/i18n.constants.ts` is the single source of truth for `SHOWCASE_LOCALES` and
`DEFAULT_SHOWCASE_LOCALE`. `astro.config.mjs` imports it for the routes integration, and `project.inlang/settings.json` must
stay aligned with it by hand; `src/i18n/settings.spec.ts` fails the run if the two drift apart.

Rules, all of which exist for a reason:

- **`.astro` files read messages through `getMessages(locale)`** from `$/i18n/messages.utils`, keyed
  by `<namespace>:<nested.key>` -- `t['home:posts.heading']()`. The same goes for `.ts` modules only
  `.astro` files reach.
- **Never call `setLocale()`.** It is process-global state and Astro renders pages concurrently, so
  two locales would race for one variable. The locale is passed explicitly, always.
- **Anything shipped to the browser imports the exact generated message modules it needs** and
  passes `{ locale }` itself, because `getMessages` wraps a barrel that re-exports every message in
  every locale. There are no islands here yet -- when the first one arrives, give it a `locale` prop
  and keep `$/i18n/messages.utils` out of its import graph.
- Paraglide's strategy is `['baseLocale']` only. Nothing reads Paraglide's own locale detection --
  the locale comes from the routes integration and is passed explicitly -- and the routes
  integration localizes URLs, so Paraglide gets no `urlPatterns` copy of the route table to drift.
- A missing key throws at build time with the key name, from the `getMessages` proxy.

### Adding a locale

1. Add it to `SHOWCASE_LOCALES` in `src/i18n/i18n.constants.ts`.
2. Add it to `locales` in `project.inlang/settings.json`.
3. Create `src/i18n/translations/<locale>/` with every namespace file and every key translated.
4. Add its name, written in that language, to `LOCALE_NAMES` in the same file. The switcher shows
   every language in itself, so the names are not translated.
5. Add its paths to every entry of `LOCALIZED_ROUTES` in `src/i18n/routes.constants.ts`; a route
   it is missing from keeps its English path under `/<locale>`.
6. Add the sample posts under `src/content/posts/<locale>/`.

### Adding a namespace or a key

A namespace is one JSON file per locale plus one line in the `pathPattern` map in
`project.inlang/settings.json`. A key is the same nested path in **every** locale's file. Keys are
semantic nested paths (`posts.readMore`); interpolation is `{{name}}`.
`src/i18n/translations.spec.ts` fails when a locale misses a namespace or a key.

Copy with a count uses i18next plural suffixes (`count_one`, `count_other`), which Paraglide
compiles into an `Intl.PluralRules` switch. Each locale needs every form its rules use: `one` and
`other` in English and French, and all six (`zero`, `one`, `two`, `few`, `many`, `other`) in
Arabic. A missing form makes Paraglide print the bare key name, so the spec checks the forms too.

Otherwise avoid underscores in key names: the i18next storage plugin reads a trailing `_suffix` as
an i18next context or plural category and will collapse sibling keys into one message with a
`context` input.

### The i18next storage plugin is local, not a CDN URL

`project.inlang/settings.json` loads the plugin from
`./node_modules/@inlang/plugin-i18next/dist/index.js`, and the package is a devDependency of this
app. Relative `modules` entries resolve against the directory holding `project.inlang/`, the same
base as `pathPattern`, and inlang reads them straight off disk instead of through `fetch`.

The inlang docs and every template use a jsDelivr URL instead. That form makes the build depend on
the network, and it fails in a bad way: with no cached plugin and no network, Paraglide does not
error -- it emits an **empty** catalogue, writes that to its own cache, and the build dies much later
at render time with `[i18n] Unknown message "..."`. The empty result is then reused by later builds
because the inputs have not changed. Pinning the plugin as a normal dependency removes that whole
class of failure: the version is in `pnpm-lock.yaml`, and `astro build` with `fetch` disabled
produces a fully translated site (verified).

`project.inlang/cache/` still holds Paraglide's own compile-output cache and stays gitignored --
both by inlang's generated `.gitignore` and by `apps/showcase/.gitignore`, so the rule also holds
on a fresh clone. `pnpm --filter @stack88/showcase run clean` wipes it.

## Routing

[`astro-localized-routes`](https://github.com/genzzo/astro-localized-routes) injects every
`.astro` page under `src/pages/` once per non-default locale: `pages/posts/[slug].astro` is served
at `/posts/x` in English, and at `/fr/articles/x` in French. A page is written once; there are no locale
folders under `src/pages/`, and adding one would collide with the injected routes (the integration
fails the build when it does).

`src/i18n/routes.constants.ts` holds only the translated paths, keyed by the page's route. With
`missingRouteBehavior: 'use_default'`, a page absent from it is served at its own path under each
locale prefix, so a new page needs no entry until its path is translated. A translated path keeps
the page's parameter names (`/articles/[slug]` for `/posts/[slug]`); the integration rejects a
renamed one.

Astro's own `i18n` config is not used, so `Astro.currentLocale` is `undefined` and `astro:i18n`
cannot be imported. Read routing from `virtual:astro-localized-routes` instead (typed after
`astro sync`, which `astro check` and every build run):

- `getLocale(Astro)` -- the locale of the current page.
- `getLocalizedPath('/posts/[slug]', locale, { slug })` -- a link to a page in one locale. Pass the
  page's route, as in `routes.constants.ts`, never a hand-built path.
- `getAlternates(Astro)` -- the current page in every locale, for the switcher and the `hreflang`
  tags. It is empty on error pages, which is why `LocaleSwitcher` falls back to each locale's home
  page.

`getStaticPaths` runs once per localized route but gets no URL, so `getLocale` cannot run there.
`localeFromRoutePattern(routePattern)` from `$/i18n/i18n.utils` reads the locale from the route's
prefix instead, and `getPostPaths(locale)` builds that locale's posts only.

Endpoints are not localized: the integration only reads `.astro` pages, so `robots.txt.ts` is
served once, at the root.

### The 404 page

`pages/404.astro` is written once, and the integration builds a copy per locale. The copies are
left out of the sitemap and carry `noindex`. In `astro dev`, the integration's middleware answers a
missing `/<locale>/...` path with that locale's copy and a 404 status.

In a build, the static host picks the error page, so the files have to be where hosts look:
`dist/404.html` and `dist/<locale>/404.html`. Astro names only the root copy that
way and builds the others to `<locale>/404/index.html`, so the `localized-404-files` integration in
`astro.config.mjs` moves them after the build. [Deploying](#deploying) covers what each host does
with them.

Dev registers the routes when the server starts. Restart `astro dev` after adding or removing a
page, or after editing `routes.constants.ts`, otherwise the new page answers only at its English
path.

## SEO

`site` in `astro.config.mjs` is `SITE_URL` from `src/lib/site.constants.ts`, a placeholder
(`https://example.com`) to replace with the deployed origin. Every absolute URL comes from it:
search engines ignore relative `hreflang` and canonical hrefs, and the sitemap needs full URLs. It is
a constant rather than an env var because a static site has one origin; when preview and production
deploys need different ones, read it from the environment in `astro.config.mjs` instead.

`components/Seo.astro`, rendered by `RootLayout` in `<head>`, writes the title and description, a
canonical link, one `hreflang` link per locale from `getAlternates` plus `x-default` for English,
and the Open Graph and Twitter tags. A page passes `noindex` to `RootLayout` (the 404 page does),
which swaps the canonical and `hreflang` links for `<meta name="robots" content="noindex">`.

`@astrojs/sitemap` writes `sitemap-index.xml`. The routes integration filters what it sees, so the
sitemap lists every page in every locale and none of the 404 copies. `pages/robots.txt.ts` points
crawlers at it.

## Deploying

`dist/` is a plain static site and any static host serves it. Hosts differ in one thing, the 404
page:

- **Cloudflare Pages** serves the `404.html` closest to the missing path, walking up to the root
  one, so `/<locale>/missing` gets `<locale>/404.html` with no configuration. A subdomain whose DNS lives
  elsewhere (Route 53, a registrar) only needs a CNAME to `<project>.pages.dev`.
- **Cloudflare Workers static assets** does the same lookup with `not_found_handling: "404-page"`
  under `assets` in the Wrangler config. Its custom domains need the zone on Cloudflare's DNS.
- **Netlify** serves only the root `404.html` until `public/_redirects` maps the locales, one line each. A rule
  never shadows a file that exists, so pages are unaffected:

  ```text
  /<locale>/*  /<locale>/404.html  404
  ```

- **GitHub Pages, S3 website hosting and CloudFront** serve one error page for the whole site, so
  every miss gets the English one. Localized 404s there need an edge function.

## Design and right to left

The page uses the shared theme's role tokens, fonts, ledge shadows and raised cards, so it matches
the web app without depending on `@stack88/ui`. Those are React components, and this site
renders none. For the same reason `SiteHeader` and `ArrowIcon` inline the two Phosphor paths they
need. Reach for `ui` only if a React integration ever arrives.

`<html dir>` comes from Paraglide's `getTextDirection(locale)`, so a language like Arabic mirrors on its own as long
as styles stay logical: `ps-*`/`ms-*`/`start-*`, never `pl-*`/`ml-*`/`left-*`. Arrows that mean back
or forward flip with `rtl:-scale-x-100` (`ArrowIcon` takes the direction). Inline code in a post is
isolated left to right, so paths and identifiers read correctly inside such sentences.

## Content collections

`src/content.config.ts` is a manifest: one `defineCollection` per source, importing each feature's
`<domain>.schema.ts` (`postSchema` from `features/posts/posts.schema.ts`), with no fetch or mapping
logic of its own. The `posts` collection uses Astro's `glob` loader over
`src/content/posts/**/*.md`, and because the locale is the first path segment the entry ids come out
as `<locale>/<slug>`.

That id shape is the whole localization mechanism. `byLocale(locale)` in `$/lib/content.utils` is
a prefix filter on the id -- there is no per-entry locale field that could disagree with it -- and
`toSlug` takes the other half. `features/posts/posts.data.ts` is the only place that calls
`getCollection`.

The markdown under `src/content/posts/` is placeholder sample content, present so the collection is
actually exercised. The same slug exists in every locale.

## Deliberately left out

Each of these is a documented seam, not an oversight.

- **Translated post slugs.** Routes are translated, slugs are not: `shared-slugs` is the same in
  every locale. To translate them, give each entry its slug per locale and link with
  `getLocalizedPath('/posts/[slug]', locale, { slug })`, passing `null` for a locale the post is
  missing in; `getAlternates` cannot know those slugs, so the switcher would need the same.
- **Remote/CMS content loaders.** A `src/lib/content-loader.ts` helper can expose localized
  collection loaders that call a feature's `<domain>.api.ts` over `fetch` and write
  `<locale>/<key>` entries into the store. They are the drop-in replacement for the `glob` loader in
  `content.config.ts` when posts come from the API -- `byLocale`, `posts.data.ts` and the pages do
  not change.
- **Client islands.** No React integration, no `<script>` blocks. When the first island lands, pass
  it `locale` as a prop and import individual generated message modules inside it.
- **Dark mode.** The theme's `.dark` roles exist, but nothing sets the class: doing so before first
  paint needs an inline `<script>`, and the site ships none yet.
- **Social images and JSON-LD.** `Seo` emits no `og:image` and no structured data. An image needs
  a file per page or a build-time generator; JSON-LD belongs in `Seo` next to the tags it repeats.
