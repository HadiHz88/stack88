---
title: 'Identifiants partagés'
description: 'Un seul identifiant par article, réutilisé par chaque langue sous une route traduite.'
publishedAt: 2026-01-15
tags: ['exemple', 'i18n']
---

Contenu de démonstration. `/posts/shared-slugs`, `/fr/articles/shared-slugs` et
`/ar/مقالات/shared-slugs` sont le même article dans trois langues : l'identifiant
est partagé, seule la route qui l'entoure est traduite.

Les routes traduites sont dans `src/i18n/routes.constants.ts`. Traduire
l'identifiant lui-même demanderait une correspondance par article ; le README
explique comment.
