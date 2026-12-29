---
title: 'Build with an agent'
description: 'You bring the product, the project brings the structure. How to brief a coding agent, and what to review yourself.'
section: 'Building with AI'
order: 1
---

To build with an agent here, the thing to know well is your product: who uses it, what they may do,
and what must never happen. Where files go, how a request is validated and how a test is written
are already decided, and the agent can read those decisions in the repository.

That does not make the code somebody else's job. An agent can follow every convention and still
build the wrong thing, so the last part of this page is about what to check yourself.

## What the agent already has

| It needs to know         | It finds it in                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| the rules of the project | `AGENTS.md` at the root, which most agents read on their own                              |
| how to do a common task  | the [agent skills](/docs/agent-skills/)                                                   |
| what a library offers    | the docs servers in [`.mcp.json`](/docs/agent-skills/#look-things-up-in-the-current-docs) |
| what one app expects     | the README in that app or package                                                         |
| how new code should look | [the generators](/docs/generators/), and the code beside it                               |
| whether it is finished   | `pnpm check`, [the quality gate](/docs/quality-gate/)                                     |
| how a feature works      | this site, as [text for agents](/docs/docs-for-agents/)                                   |

So there is no need to paste conventions into a prompt. If you find yourself doing it, the rule
belongs in `AGENTS.md`.

## Describe the product, not the files

A good request says what a person can do, who that person is, and where the limits are:

```text
Let signed-in users keep notes. A note has a title of up to 120 characters
and a body. People see and edit only their own notes. Admins cannot read them.
Deleting a note asks first and cannot be undone. Web app only for now.
```

Compare it with "add a notes feature". The agent would still produce something that compiles, after
guessing who can read a note, whether deleting is final, and which apps need it. Those guesses are
the product, and they are yours to make.

Before you send a request, check that it answers:

- **Who** can do this, and who must not?
- **What are the limits**: lengths, amounts, how many?
- **What happens when it goes wrong**, or when there is nothing to show yet?
- **Which apps** get it now?
- **What is left out** on purpose?

## Work in small steps

1. **Ask for a plan first** when the task touches more than one app. Correcting a plan takes a
   sentence. Correcting forty files takes an afternoon.
2. **Agree on the data before the screens.** The schema and the contract decide what every app sees,
   so read those first. The [tutorial](/docs/tutorial/schema-and-contract/) shows how small they are.
3. **Keep one task to one branch**, and commit when it passes. A small diff is one you will read.
4. **Start a fresh conversation for the next task.** What the agent has to know is in the
   repository, not in the chat.

End the request with how it should prove the work:

```text
Run pnpm check when you are done, and show me anything that fails.
```

## What to review yourself

The gate proves that the code fits the structure. It does not know what your product promised. Read
these parts line by line, whoever wrote them:

- **Permissions.** Who can read, change and delete each record? Look for the check in the API. A
  button hidden in the web app protects nothing.
- **Migrations.** Open the generated SQL. A renamed column can come out as a drop and a new one,
  which loses its data.
- **Deletions.** What goes with the record, and can it be brought back?
- **Payments** and anything else that spends money or sends an email. What happens if it runs twice?
- **Secrets and personal data.** Nothing private in a log, an error message or an app's public
  variables.
- **Tests.** Does one fail when the rule is broken? A test that repeats the code proves nothing.
- **New dependencies.** Is each one needed, and is it the package you think it is?

Then use the feature. Sign in as someone who should not see it, leave the form empty, and switch the
web app to Arabic.

## When the agent gets it wrong

If it breaks the same convention twice, correct the repository rather than the chat. Add the rule to
`AGENTS.md`, or to the [skill](/docs/agent-skills/#change-a-skill) for that task. A rule a tool can
check is better still, because a check does not depend on being read.

Keep `AGENTS.md` short. It is read at the start of every task, and each line you add makes the
others easier to miss.
