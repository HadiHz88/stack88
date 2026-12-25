# @stack88/docs

The template's own site, served at `https://stack88.hadihz.me`: the landing page, the docs, the
changelog and the privacy policy, in `en` (unprefixed), `fr` and `ar` (right to left). The docs
are English only. It is built exactly like
`apps/showcase` — Astro 7, `astro-localized-routes`, Paraglide JS, `@stack88/tailwind-config` — so
read [its README](../showcase/README.md) for the i18n rules, translated routes and SEO; this file
covers only what differs.

One difference runs through every file: the path alias is `~/*`, not `$/*`. dependency-cruiser
resolves all apps through one `tsconfig.depcruise.json`, and this app's files share their names
with the showcase's, so one alias for both would resolve its imports into the showcase.

`@stack88/create` deletes this workspace, and every root config line that names it, from the projects
it creates (`tooling/create/src/transforms/template-only.transform.ts`).

```sh
pnpm --filter @stack88/docs dev        # http://localhost:4322
pnpm --filter @stack88/docs build      # -> dist/
pnpm --filter @stack88/docs typecheck  # astro check
pnpm --filter @stack88/docs test       # vitest
pnpm --filter @stack88/docs run clean  # dist, .astro, generated output, inlang cache
```

## Layout

```text
src/
  i18n/                      as in the showcase: locales, routes, getMessages, catalogs
                             (common, home, docs, changelog, privacy, errors)
  content.config.ts          docs, ui, lessons, legal (markdown per locale) and changelog (the
                             repository CHANGELOG.md)
  content/docs/              one markdown file per docs page, English only
  content/ui/                one markdown file per page of the UI area, English only
  content/lessons/           one YAML file per illustrated walkthrough
  content/legal/{en,fr,ar}/  privacy.md
  features/home/             one *.constants.ts per section (home, schema-flow, quality-gate,
                             locale-samples) and the landing page sections in components/
  features/docs/             docs.schema.ts, docs.data.ts, docs.utils.ts (order, groups, paths),
                             components/ (DocsPage, DocsSidebar, DocsNav, DocsToc, DocsPager,
                             DocsLesson), and lesson.schema.ts with the lesson-*.utils.ts that turn
                             a lesson and a moment into a scene
  features/ui-examples/      the live examples of the UI area: ui-examples.constants.ts (pages,
                             titles, sample data), ui-examples.data.ts (code, props and files read
                             from source), components/ (one *Example.tsx each, the UiExample frame,
                             UiExamples, which lists them, and the parts of a component page)
  features/changelog/        the loader that reads ../../CHANGELOG.md, the parser and lanes in
                             changelog.utils.ts / changelog.constants.ts, components/ChangelogGraph
  features/legal/            legal.schema.ts, legal.data.ts
  components/                Seo, SiteHeader, SiteFooter, LocaleSwitcher, ThemeScript, ThemeToggle,
                             BrandMark, PageHeader, Prose, ArrowIcon, CodeCopy, BrandIcon,
                             RevealScript, TransitionScript
  lib/                       env.ts, shiki.options.ts (theme and code frames), site and theme constants,
                             dates, the icon grid
  lib/fonts/                 the font families and the provider that reads them from node_modules
  lib/file-tree/             the tree fence: parser, renderer, file icons and the markdown plugin
  lib/start-routes/          the npm notice and the two ways to start, a markdown plugin
  lib/iso/                   the isometric drawing kit: boxes, pucks, cables, packets, labels, the
                             scene and its clock
  pages/                     index, docs/[...slug], ui/[...slug], changelog, privacy, 404, robots.txt, llms.txt and
                             llms-full.txt
```

## Static only

The UI area aside, the site ships no framework runtime. `@astrojs/react` renders the Phosphor icons
from `@stack88/ui/icons` and the `buttonVariants` / `linkVariants` recipes at build time. The
exception is the UI area, whose examples hydrate (see UI area);
`src/static-only.spec.ts` fails the run if a `client:*` directive appears in any other file.

Behaviour comes from a few small inline scripts, each optional: `ThemeScript.astro` and
`ThemeToggle.astro` set and switch the theme, `CodeCopy.astro` reveals and wires the copy button on
code blocks, `DocsToc.astro` marks the section being read, `SchemaFlow.astro`
runs the rename demo, `QualityGate.astro` replays the checks with a chosen mistake,
`LocaleShowcase.astro` tours the languages once, `DocsLesson.astro` animates a walkthrough and
steps through it,
`RevealScript.astro` starts the home and changelog sequences when they scroll in, and
`TransitionScript.astro` picks the link a docs title grows out of. Every control a script drives is
rendered `hidden` or still, so a page without scripts reads as a plain page rather than one with
dead buttons. The language switcher is pure CSS (radios and `:has()`), and
so is the mirroring it shows. Astro's `prefetch` adds one
more script, which fetches a link's page on hover or focus.

## Theme

Light and dark are the role mappings from `@stack88/tailwind-config`, switched by the `dark` class
on `<html>`. `ThemeScript.astro` sets it inline in the head, before the first paint: a choice the
reader made with the header's `ThemeToggle.astro` wins (stored under `THEME_STORAGE_KEY`), and
without one the system setting decides and keeps deciding when it changes. Without scripting the
page follows nothing and stays light. A light, dark and system menu like the web app's is the
upgrade path; the toggle has no way back to following the system short of clearing the site's
storage.

Rendered markdown takes its styles from `.prose` in `src/styles/global.css`, beside the code
frames. Body text sits a step below the ink so headings, bold and inline code stand out; every
colour there is a role, so it follows the theme. Code strings and numbers use `--code-literal`,
defined in the same file, because `accent-strong` is too dim on the dark surface.

## Fonts

Astro's Fonts API serves the three families (`src/lib/fonts/fonts.options.ts`, wired in as `fonts`
in `astro.config.mjs`), so this app imports `core.css` from `@stack88/tailwind-config`, the theme
without its Fontsource stylesheets. `RootLayout.astro` renders a `<Font />` per family, which
inlines the `@font-face` rules and preloads the Latin file of the two Latin families, plus the
Arabic one on Arabic pages. `src/styles/global.css` builds `--font-sans` and `--font-display` from
the variables Astro names the families in.

The files still come from the `@fontsource-variable/*` packages: `installed-fonts.provider.ts`
wraps Astro's `npm` provider with `remote: false`, so a build reads `node_modules` and never the
network. The wrapper is there because that provider does not say which subset a face is, and the
preload filter needs to know.

`public/_headers` tells Cloudflare Pages to cache everything under `/_astro/` for a year. Those
names carry a content hash, and without the header every page re-checks the stylesheet and the
fonts with the server, which is long enough for the text to paint in a system font first.

Astro can also generate a system fallback resized to match each family. It is off (`fallbacks: []`):
that fallback sits right after its family and covers every character, so Arabic text would be drawn
in it before the Arabic family is tried. Hand-written `@font-face` fallbacks limited to Latin are
the upgrade path if the first visit's swap ever needs softening.

## Motion

Motion follows Emil Kowalski's rules (https://github.com/emilkowalski/skills): it explains
something or answers an action, it never decorates text people come to read, and it uses
`transform`, `opacity`, `clip-path` and `--ease-enter` from `@stack88/tailwind-config`. The
shared keyframes and the `[data-reveal]` hold live in `src/styles/global.css`. A sequence plays
once; an interactive one uses transitions so a quick second click reverses it mid-way. Two loops are
the exception, the logo strip and the pulses of the schema diagram: both pause under the pointer, and
the pulses rest off screen. Under
`prefers-reduced-motion` the theme cuts durations and this app also drops the delays, so content
shows at once.

Going from one page to another is a cross-document view transition, declared in
`src/styles/transitions.css`: every page is still its own document and no router runs in the
browser. The page being left holds still while the next one fades in over it, so the header and the
docs sidebar never move, and three things travel: the bar under the header's current link, the bar
beside the sidebar's, and a docs page's title, which grows out of the sidebar or pager link that
opened it. Browsers without the feature, and readers who ask for reduced motion, get a plain
navigation. Astro's `<ClientRouter />` is the upgrade path: it animates in those browsers too, but
it keeps one document alive across pages, so every script above would have to start again on
`astro:page-load`.

The footer's wordmark rises letter by letter as it scrolls into view, a scroll-driven animation in
`SiteFooter.astro` that needs no script and stays still where the browser lacks one. The release
beside it is the newest entry of the repository's `CHANGELOG.md`, read at build time.

Brand logos are Simple Icons through Iconify (`@iconify-json/simple-icons`), drawn at build time
by `BrandIcon.astro` from a slug, so no icon reaches the browser as a request. The set carries no
colours: each brand's hex sits beside its slug in `home.constants.ts`, taken from Simple Icons.

## Docs

One markdown file in `src/content/docs/` is one page, at `/docs/<file name>/`; `index.md` is
`/docs/`. The frontmatter places it in the sidebar:

```yaml
title: 'Shared contracts'
description: 'One line under the title, and the meta description.'
section: 'Fundamentals' # one of DOCS_SECTIONS in features/docs/docs.constants.ts
order: 1 # position within the section; previous and next follow the same order
```

A sidebar group is a native `<details>`, and the one that holds the current page starts open. A small
script in `DocsSidebar.astro` keeps the groups the reader opened, and the sidebar's scroll, from one
page to the next in the same tab. Groups slide only when they are clicked, never on page load.

The table of contents lists the page's `##` and `###` headings. A fenced block's caption shows its
language, or a file name given as `title`: ` ```ts title="apps/api/src/main.ts" `. Code colours come
from role tokens in `src/lib/shiki.options.ts`, so they follow the theme.

A ` ```tree ` fence draws a folder structure instead of code. One entry per line, two spaces of
indentation per level, and two or more spaces before an optional note, which may hold `code` in
backticks:

```text
apps/web/src/features/notes/
  api/
    notes.api.ts        one function per endpoint
  components/
    NoteForm.tsx        View
```

A name that ends in `/`, or has entries below it, is a folder; one with entries is a native
`<details>`, open at first, so it folds without a script. A file takes its icon from how its name
ends (`FILE_TREE_LOGOS` in `src/lib/file-tree/file-tree.constants.ts`): add a line there for a new
file type, naming a Simple Icons logo. The fence is rewritten at build time by a Sätteri plugin
(`markdown.processor` in `astro.config.mjs`), which is why `@astrojs/markdown-satteri` is a direct
dependency; the styles are in `src/styles/file-tree.css`.

Two `:::` directives follow the `NPM_CREATE_AVAILABLE` build variable (see Deploying), through the
plugin in `src/lib/start-routes/`. `:::npm-notice` holds text that shows only while the package is not
on npm. `::::start-routes` holds one `:::start-route{#template}` and one `:::start-route{#npm}`; the
variable decides which comes first and is open. Any other container directive fails the build.

The docs and the UI area exist in English alone: `missingRouteBehavior` in `astro.config.mjs` skips the French and
Arabic copies of every route under `ENGLISH_ONLY_ROUTE_PREFIXES`, so `/fr/docs/` is a 404, the header
links every locale to `/docs/` and `/ui/` with `hreflang="en"`, and the language switcher on a docs page leads
to the other locales' home pages. Translating them means adding the locale's copies of the markdown
and dropping its prefix.

Headings have ids but no self-links; a small rehype plugin after Astro's heading ids is the upgrade
path if readers ask for them.

## UI area

One markdown file in `src/content/ui/` is one page, at `/ui/<file name>/`; `index.md` is `/ui/`. It
is a collection of its own with its own sidebar groups (`UI_SECTIONS`), and otherwise works like the
docs. A page about one component names it in the frontmatter:

```yaml
component:
  folder: select-field # under packages/ui/src/components
  baseUi: select # the page's name on base-ui.com; leave out when it is not built on Base UI
  types: [SelectFieldProps, SelectOption] # the exported types to print, in order
```

That adds the links under the title, the props and the list of files to edit. Both are read from the
source of `packages/ui` at build time, so they cannot go out of date, and a folder or type that does
not exist fails the build.

To add an example, write `features/ui-examples/components/<Name>Example.tsx`, give it a page, title,
file and description in `UI_EXAMPLES`, and add a `<UiExample>` to `UiExamples.astro` in the same
order. The one marked `isLead` runs above the page's text; the rest follow it, in the table of
contents. The code under an example is read from the file that runs. Each island is `client:visible`,
so it loads when it scrolls into view and the reader pays only for what they reach.

The examples live here rather than in a shared package on purpose: created projects drop this app,
so they never receive them. The web app's own `/ui` catalogue, which they do receive, stays the full
list of variants.

`public/_redirects` sends the old addresses of moved pages to the new ones. Add a line when a page
moves.

## Text for language models

`/llms.txt` indexes the docs in the [llmstxt.org](https://llmstxt.org) format and `/llms-full.txt`
holds every page's text. Both are endpoints built from the `docs` and `ui` collections, so a new page joins
them by existing. `docs-text.utils.ts` turns what is not markdown into text: a lesson becomes its
numbered steps, a UI page its examples' code, props and files, and the `:::` directives follow `NPM_CREATE_AVAILABLE` as
on the site. A new directive or page extra needs its text there too; an unknown directive fails the
build. A markdown copy of each page, which the format also suggests, is the upgrade path.

## Lessons

A lesson is an animated isometric diagram with a few steps of text, shown above a docs page. Add
`lesson: <file name>` to the page's frontmatter and write `src/content/lessons/<file name>.yaml`;
`lesson.schema.ts` is the reference for every field and fails the build on a step that refers to
something it does not show.

```yaml
entities: # everything that can stand on the floor, placed once
  - { id: web, shape: box, at: [0, 0], size: [2.1, 2.1, 0.9], kind: sky, label: web }
  - { id: api, shape: box, at: [4.6, 0], size: [2.1, 2.1, 0.9], kind: sky, label: api }
links: # every cable a step may draw
  - { id: web-api, from: web, to: api }
steps:
  - short: Sideways # the tab
    title: Apps never import each other
    body: ['Backticks become `code`.']
    show: [web, api] # the camera closes in on these
    links: [{ id: web-api }]
    flows: [{ link: web-api, during: [0, 0.6], tone: accent, blocked: true }]
    marks: [{ on: api, pill: no entry, glow: true, tone: bad }]
```

`at` is a position on the floor, where `x` runs up and to the right and `y` down and to the right.
`during` is a stretch of the step's `cycle`, as fractions of it. Tones carry meaning and stay the
same across lessons: `accent` is an import or a type, `signal` a request or work in progress,
`return` a response, `ok` and `bad` a verdict. Keep the `rose` kind for what is broken.

Three layout rules save a look in the browser: boxes joined by a cable sit at least 4.4 apart,
since cables and dots are drawn under the objects; a cable must not pass through a box it does not
join; and a pill stays under about 14 characters.

The scene is a pure function of the lesson and a time: `renderLessonFrame` returns one SVG string
and the script sets it every frame, so nothing holds state between frames. The build draws each
lesson's first still frame and all of its text, which is what a reader without scripting, or with
`prefers-reduced-motion`, sees. The clock stops when nothing moves, when the reader pauses it, and
while the diagram is off screen.

The diagram, its controls and the step text share one card whose size never changes. An inline
script at the top of the section marks it `data-enhanced` before it paints, which shows the
controls and stacks every step's text in one grid cell: the card is as tall as its longest step,
so changing step moves nothing on the page. Keep it that way when adding a control: anything whose
size depends on the step belongs inside that cell. Every colour is an `--iso-*` token in `src/styles/iso.css`, with
its dark value beside it.

The engine is declarative on purpose: a diagram that needs a shape or a motion the schema lacks
adds it to `lib/iso` and the schema, never to one lesson.

## Changelog

release-please writes `CHANGELOG.md` at the repository root on every release, and the `changelog`
collection reads it at build time: a release redeploys the site with its notes, with no API call.
Until the first release the file does not exist and the page shows an empty state linking to the
commit history.

The page draws the notes as a git graph rather than rendering the markdown: `parseChangelog` reads
release-please's format (a `##` per release, a `###` per commit type, one bullet per change) and
each change's scope picks a lane from `CHANGELOG_LANES`, with an unknown scope or none on `repo`.
Within a release the lanes fork from the release line, carry their changes and merge back at the
release's node. Hovering a lane fades the others. A new app or package scope belongs in the
matching lane's `scopes`. The notes stay in English on every locale (`lang="en"`, `dir="ltr"`); the page says
so in French and Arabic.

The loader reads the file once per build or dev start. Restart `dev` to see an edited changelog.

## Deploying

Cloudflare Pages, with DNS left in Route 53:

1. Create a Pages project from the GitHub repository with the production branch `master`, the build
   command `pnpm exec turbo run build --filter=@stack88/docs` and the output directory
   `apps/docs/dist`.
2. Add `stack88.hadihz.me` as a custom domain on the project, then create the record it asks for in
   the `hadihz.me` hosted zone: a `CNAME` from `stack88` to `<project>.pages.dev`.

Pages reads `public/_headers` for the cache rule on hashed assets (see Fonts). It serves the
`404.html` nearest the missing path, so `/fr/…` and `/ar/…` get their own error page (the
`localized-404-files` step in `astro.config.mjs` puts them there).

`NPM_CREATE_AVAILABLE` says whether `pnpm create @stack88` works. Unset or `false`, the home page,
"Getting started" and "Creating a project" say it is not available yet and lead with the GitHub
template; `true` removes the notice and leads with the npm command. It is read at build time
(`src/lib/env.ts`), so on Cloudflare Pages set it under **Settings › Variables and Secrets** for
production, then redeploy. CI builds the site both ways. To see the npm version locally:

```sh
NPM_CREATE_AVAILABLE=true pnpm --filter @stack88/docs dev
```
