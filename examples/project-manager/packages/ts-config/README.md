# @project-manager/ts-config

Shared TypeScript presets. `base.json` carries the strictness every workspace gets — `strict`,
`noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
`noImplicitReturns`, `noPropertyAccessFromIndexSignature`, `allowUnreachableCode: false`,
`allowUnusedLabels: false`, `verbatimModuleSyntax`, `moduleDetection: "force"`,
`forceConsistentCasingInFileNames`, `skipLibCheck` — and the three others add a target environment:

| Preset              | For                               | Notable options                                                     |
| ------------------- | --------------------------------- | ------------------------------------------------------------------- |
| `node.json`         | the API, `infra`, shared packages | `ES2023`, `NodeNext` module and resolution, `sourceMap`             |
| `web.json`          | `apps/web`, `apps/showcase`       | `ES2023` + DOM libs, `Bundler`, `react-jsx`, `erasableSyntaxOnly`   |
| `react-native.json` | `apps/mobile`                     | `ESNext` + `Bundler`, `react-jsx`, `erasableSyntaxOnly`, no DOM lib |

An app extends one and adds only what is app-specific — its `include`, its `paths`, an `outDir`:

```json
{
  "extends": "@project-manager/ts-config/web.json",
  "include": ["src", "vite.config.ts"]
}
```

Because `verbatimModuleSyntax` is enabled in `base.json`, type-only imports must always use
`import type` across every workspace. On `node.json` (`NodeNext`), relative imports write `.js`
extensions even though the source is `.ts`.
