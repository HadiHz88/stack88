---
title: 'Shared slugs'
description: 'One slug per post, reused by every locale under a translated route.'
publishedAt: 2026-01-15
tags: ['sample', 'i18n']
---

Placeholder content. `/posts/shared-slugs`, `/fr/articles/shared-slugs` and
`/ar/مقالات/shared-slugs` are the same post in three locales: the slug is shared,
and only the route around it is translated.

The translated routes live in `src/i18n/routes.constants.ts`. Translating the slug
itself would take a per-entry mapping; the README explains how.
