---
title: 'Docs for your agent'
description: 'This whole site as plain text: a short index in llms.txt and every page in llms-full.txt.'
section: 'Building with AI'
order: 3
---

This site is also published as text, without the navigation and the styling, for tools that read
rather than browse. The format is the one described at [llmstxt.org](https://llmstxt.org).

| File                                                        | Holds                                                | Use it                                           |
| ----------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------ |
| [`/llms.txt`](https://stack88.hadihz.me/llms.txt)           | each page's title, link and one-line summary         | in most cases: the agent opens the page it needs |
| [`/llms-full.txt`](https://stack88.hadihz.me/llms-full.txt) | the text of every page, with the UI examples' source | with a tool that indexes or searches a document  |

Both are rebuilt with the site, so they always match the pages.

## Point an agent at them

Start with the index, and name the subject:

```text
Read https://stack88.hadihz.me/llms.txt and open the pages
about file uploads. Then add an attachment to notes.
```

The full file is close to 300 KB. Pasted into a conversation, it takes up room the agent needs for
your code, so keep it for tools that search a document instead of reading it whole.

If you want the agent to know where to look every time, add a line to your `AGENTS.md`:

```md title="AGENTS.md"
The template's docs are indexed at
https://stack88.hadihz.me/llms.txt. Where they disagree with
this file or the code, this file and the code win.
```

## Your repository comes first

The site describes the current template. Your project was created from it on a certain day and has
been yours since, so the two drift apart. For anything about your code, the order is:

1. the code itself
2. `AGENTS.md`, and the README beside the code
3. the [agent skills](/docs/agent-skills/)
4. this site

An agent that trusts the site over the repository can bring back something you changed on purpose. A
new project does not mention these files in its `AGENTS.md`, so adding them is your choice.
