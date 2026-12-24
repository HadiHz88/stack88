---
title: 'Philosophy'
description: 'The ideas behind stack88, and how they connect the apps, the packages and the checks.'
section: 'Start here'
order: 2
---

You bring the product, and stack88 brings the structure. This page explains the ideas behind that
structure, so that the rest of the documentation reads as one system rather than a list of tools.

## Several apps, one product

People meet a product in more than one place: a web app, a phone, a public site. Each of those is
its own app here, built and deployed alone. What makes them one product is in `packages/`: the shape
of the data, the endpoints and the translations. Sign-in comes from one API, for every app that needs it.

That is the reason for a monorepo. A change to something shared, and to every app that uses it, is
one commit that is checked as a whole.

## Each fact is written once

When the same fact lives in two places, one of them ends up wrong. So each kind of fact has one
home, and everything else reads it from there:

| The fact                         | Its home                   | Who reads it                                     |
| -------------------------------- | -------------------------- | ------------------------------------------------ |
| The shape and limits of the data | `packages/schemas`         | the API, its reference, web and mobile           |
| An endpoint                      | `packages/contracts`       | the API that serves it, the client that calls it |
| A message, in every language     | `packages/i18n`            | the API, its emails, web and mobile              |
| Colours, type and spacing        | `packages/tailwind-config` | the web app, the Astro site and the components   |

[Shared contracts](/docs/contracts/) follows the first two from the schema to the screen, and
[Internationalization](/docs/internationalization/) does the same for a message.

## Imports point one way

Apps use packages, and packages never use apps. Apps never import each other. Inside an app,
features do not import each other either: what two of them need moves to a shared folder.

The point is knowing what a change can break. An edit inside a feature stays inside it, and an edit
to a package reaches the apps that use it. [Project layout](/docs/project-layout/) has the full map.

## The code is yours

The components, the sign-in screens and the emails are source files in your repository, so you
change them by editing them. No framework of ours sits underneath to configure or wait for.

Underneath, libraries do the work that is hard to get right. [Base UI](https://base-ui.com) handles
keyboard, focus and screen readers, and better-auth handles passwords, sessions and passkeys. Your
code decides how things look and what the product does.

## Rules are checked, not remembered

A rule that lives only in a document is forgotten by the third week. Here each rule is written down
for people and agents, and a tool enforces it wherever one can:

- **[The quality gate](/docs/quality-gate/)** fails a change that breaks a boundary, a type or a
  test.
- **[Code generators](/docs/generators/)** write new code that already passes.
- **[Agent skills](/docs/agent-skills/)** teach the same way of working to a coding agent.

The gate checks structure. It cannot tell whether the product is right: who may see a record, or
what a deletion should remove, is still yours to decide and review.

## Small first

Each part is the smallest version that does its job. When a larger option exists, the README
beside the code names it, so you can move to it when you need to and carry nothing until then.

## Follow one change

The [tutorial](/docs/tutorial/first-steps/) builds a notes feature. Suppose you rename a note's
`title` to `name` in `packages/schemas`, and change nothing else:

1. **The other schemas stop compiling.** The one for creating a note picks `title` from the first.
2. **The web and mobile apps stop compiling** wherever they show `note.title`.
3. **The API's test for its mapper fails.** The mapper still sends `title`, and the schema it parses
   with now wants `name`.

None of those needed someone to remember the list. Two things do: the database column keeps its name
until you change the table and [generate a migration](/docs/tutorial/table-and-endpoints/), and the
label on screen still says "Title" in three languages.

Next, [Getting started](/docs/getting-started/) creates a project and runs it.
