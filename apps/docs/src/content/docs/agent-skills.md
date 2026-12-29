---
title: 'Agent skills'
description: 'Fifteen guides that teach a coding agent how this repository works, committed with the code.'
section: 'Building with AI'
order: 2
---

A coding agent that does not know your repository writes code that works and still fails
`pnpm check`: a query in a controller, a string in English alone, a table with no migration. Every
new project comes with skills that tell it how the work is done here.

A skill is a folder with a `SKILL.md`: a name, a description of when it applies, and the steps to
follow. The agent sees the descriptions at all times and reads the rest only when a task matches, so
fifteen skills cost little until one is needed. The format is the open
[Agent Skills](https://agentskills.io) one, so the skills are not tied to a single tool.

```tree
AGENTS.md             the rules that always apply
CLAUDE.md             a link to AGENTS.md
.agents/
  skills/             one folder per skill
    add-feature/
      SKILL.md
.claude/
  skills              a link to .agents/skills
skills-lock.json      where each library skill came from
.mcp.json             documentation servers the agent can search
```

Codex, Cursor, Gemini CLI and other agents read `.agents/skills/`. Claude Code reads
`.claude/skills`, which leads to the same files, so there is one copy to maintain.

## Skills for this repository

Five skills are written for the structure your project starts with. Each is a procedure that ends
with `pnpm check`.

| Skill            | Use it to                                                                          |
| ---------------- | ---------------------------------------------------------------------------------- |
| `add-api-domain` | add an endpoint or a domain: schema, contract, Nest module, unit and e2e tests     |
| `add-feature`    | add a page, form or screen to the web or mobile app, with its route and role guard |
| `add-i18n-keys`  | add copy in English, French and Arabic, with every plural form                     |
| `add-package`    | move code two apps need into `packages/`, with its place in the import rules       |
| `db-migration`   | change a table and generate its migration, including the tables better-auth needs  |

They build on the rest of the template. `add-api-domain`, for instance, starts by running
[the generator](/docs/generators/), then covers what a generator cannot decide.

## Skills for the libraries

Ten more come from other authors and teach a library in general. They help most where a library is
newer than what the agent was trained on.

| Skill                                                               | Covers                                       |
| ------------------------------------------------------------------- | -------------------------------------------- |
| `nestjs-best-practices`                                             | Nest modules, dependency injection, security |
| `drizzle`                                                           | Drizzle schemas, queries and migrations      |
| `better-auth-best-practices`, `better-auth-security-best-practices` | configuring and hardening better-auth        |
| `react-router`, `router-plugin`                                     | TanStack Router and its Vite plugin          |
| `tanstack-query`                                                    | server state in React                        |
| `expo-native-ui`, `expo-dev-client`                                 | native screens and development builds        |
| `astro`                                                             | Astro pages and content collections          |

A general guide sometimes recommends what this repository does differently. `AGENTS.md` settles it:
where a library skill disagrees with it, `AGENTS.md` wins.

## Look things up in the current docs

A skill is a copy, and a library moves on. `.mcp.json` lists two [MCP](https://modelcontextprotocol.io)
servers that let the agent search the current documentation. Neither needs an account.

| Server              | Searches                                                                                |
| ------------------- | --------------------------------------------------------------------------------------- |
| `better-auth`       | the [better-auth docs](https://better-auth.com/docs/ai-resources/mcp), for your version |
| `tailwind-variants` | the [Tailwind Variants docs](https://www.tailwind-variants.org), used by `packages/ui`  |

Claude Code reads this file and asks you once whether to trust the servers. Other agents keep their
own list, so add the same addresses there: Cursor's is `.cursor/mcp.json`.

## Use a skill

Describe the task, and the agent picks the skill from its description:

```text
Add a notes page to the web app, for signed-in users only.
```

You can also name one. In Claude Code, type its name as a command:

```text
/add-api-domain invoices, stored in a table, owned by a user
```

A skill guides the agent and guarantees nothing. [The quality gate](/docs/quality-gate/) is what
checks the result, whoever wrote it.

## Change a skill

The five repository skills are yours. When a convention changes, edit the skill in the same commit
as the code, along with `AGENTS.md` if it states the rule and the
[generator template](/docs/generators/) if one follows it. A skill that describes last month's
structure makes the agent repeat it.

Leave the library skills as they are, so they can be updated from their source. Put your own rule in
`AGENTS.md`, which already takes precedence.

## Add your own

A task you have explained to an agent twice is a good candidate. Create a folder and a `SKILL.md`:

```md title=".agents/skills/release-notes/SKILL.md"
---
name: release-notes
description: Write the release notes for a version from its merged pull requests. Use when cutting a release or updating the changelog.
---

# Release notes

1. List the pull requests merged since the last tag.
2. Keep what a user would notice, and drop the rest.
3. Write one line for each, starting with a verb.
```

- **The name** matches the folder: lowercase letters, digits and single hyphens.
- **The description** decides whether the skill is ever read. Say what it does and when to use it,
  in the words you would use to ask for it.

Then add its name to the list of repository skills at the top of `AGENTS.md`, and a line such as
`!.agents/skills/release-notes/` to `.prettierignore`. Prettier skips the skills folder except for
the ones listed there.

## Add or update a library skill

The [`skills`](https://github.com/vercel-labs/skills) command installs published skills and records
them in `skills-lock.json`. A skill is a set of instructions your agent will follow, so read it
before you commit it.

```sh
npx skills add expo/skills --skill expo-animation   # install one
npx skills list                                     # each skill, its source, and local edits
npx skills update -p                                # update the ones that come from GitHub
npx skills remove expo-native-ui                    # delete one
```

`drizzle`, `react-router` and `router-plugin` are different: they ship inside the npm packages they
describe, so they match the installed version, and `update` skips them. After upgrading one of those
packages, copy its skill again:

```sh
cp -R apps/api/node_modules/drizzle-kit/skills/drizzle .agents/skills/
cp -R apps/web/node_modules/@tanstack/react-router/skills/react-router .agents/skills/
cp -R apps/web/node_modules/@tanstack/router-plugin/skills/router-plugin .agents/skills/
```

`npx skills list` then marks it as modified, because the lock file still describes the older copy.
That is harmless.

Do not run `npx skills install` or `npx skills sync` here. Both look for those packages in the root
`node_modules`, where pnpm does not put an app's dependencies, and remove the three skills as no
longer provided. The skills are committed, so a clone already has them all.

## What the scaffolder leaves behind

The template's repository has a sixth skill of its own, `git-workflow`. It covers how stack88 is
branched, promoted and released, so the scaffolder removes it and your project starts with no branch
rules for agents. If your team has a workflow, it makes a good first skill.

The other fifteen are copied whichever apps you keep, with your project's scope in place of
`@stack88`. Remove the ones for an app you left out. In a project without the mobile app:

```sh
npx skills remove expo-native-ui expo-dev-client
```

The scaffolder also lists the files, skills included, that still mention an app you dropped.
