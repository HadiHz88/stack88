# @monostack-kit/ts-config

Shared TypeScript presets. `base.json` carries the strictness every workspace gets — `strict`,
`noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
`forceConsistentCasingInFileNames`, `skipLibCheck` — and the three others add a target environment:

| Preset              | For                         | Notable options                                          |
| ------------------- | --------------------------- | -------------------------------------------------------- |
| `node.json`         | the API, `infra`, `schemas` | `NodeNext` module and resolution, `verbatimModuleSyntax` |
| `web.json`          | web, admin, showcase        | `ESNext` + `Bundler`, DOM libs, `react-jsx`, `noEmit`    |
| `react-native.json` | mobile                      | `ESNext` + `Bundler`, `react-jsx`, `noEmit`, no DOM libs |

An app extends one and adds only what is app-specific — its `include`, its `paths`, an `outDir`:

```json
{
  "extends": "@monostack-kit/ts-config/web.json",
  "include": ["src", "vite.config.ts"]
}
```

The gotcha is `verbatimModuleSyntax` in `node.json`: type-only imports must say so
(`import type { Foo } from './foo.js'`), or the emitted JavaScript keeps an import of a module that
holds nothing but types and fails at runtime. It pairs with `NodeNext`, which is why ESM workspaces
on this preset write `.js` extensions in their own relative import specifiers even though the source
is `.ts`.
