# Project manager

A small app made with [stack88](../../README.md). You sign in, create projects, add tasks to them, and move
each task from to do to done.

It exists to be read. It adds two features, projects and tasks, to a new stack88 project, and they
pass through every layer: the database, the API, the shared contracts and the web app, in English,
French and Arabic.

## Run it

You need Node 26, pnpm 12 and Docker. This folder is a project of its own, so run everything from
here, not from the root of the repository:

```sh
cd examples/project-manager
pnpm install
cp apps/web/.env.example apps/web/.env
cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET
pnpm services:up
pnpm --filter @project-manager/api db:migrate
pnpm dev
```

`openssl rand -base64 32` prints a value for `BETTER_AUTH_SECRET`.

Open http://localhost:5174, create an account with any email, and go to **Projects**. No email is
sent: the API prints it in the terminal, with the code that confirms the address. The API's
reference is at http://localhost:3000/docs. `pnpm services:down` stops the services.

If you have another stack88 project running, its services hold the same ports. Stop them first.

## Where to start reading

Follow one task from the database to the screen:

| Step                              | File                                                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| What a task is                    | [`task.schema.ts`](packages/schemas/src/task.schema.ts)                                                                      |
| The endpoints                     | [`tasks.contract.ts`](packages/contracts/src/tasks.contract.ts)                                                              |
| The table                         | [`schema/tasks.ts`](apps/api/src/database/schema/tasks.ts)                                                                   |
| The queries, and who may run them | [`tasks.service.ts`](apps/api/src/api/tasks/tasks.service.ts)                                                                |
| The routes                        | [`tasks.controller.ts`](apps/api/src/api/tasks/tasks.controller.ts)                                                          |
| The API tested end to end         | [`tasks.e2e.spec.ts`](apps/api/src/api/tasks/tasks.e2e.spec.ts)                                                              |
| Loading and changing tasks        | [`useTasks.ts`](apps/web/src/features/tasks/hooks/useTasks.ts), [`useTask.ts`](apps/web/src/features/tasks/hooks/useTask.ts) |
| The list on screen                | [`TaskList.tsx`](apps/web/src/features/tasks/components/TaskList.tsx)                                                        |
| The page                          | [`$projectId.tsx`](apps/web/src/routes/_app/projects/$projectId.tsx)                                                         |

Projects follow the same path.

## Choices worth noticing

- **A task has no owner column.** It belongs to a project, and the project belongs to a user, so
  every task query checks the project. Someone else's task answers 404, like one that never existed.
- **Projects are paged, tasks are not.** `kit` generates paged lists, and projects keep that. The
  task list shows the whole project at once, so its endpoint returns a plain array. A project with
  thousands of tasks would need pages too.
- **A status changes on screen before the API answers.** `useTask` shows the status being saved, and
  goes back to the stored one if the request fails.

## How it was made

```sh
pnpm create @stack88 project-manager --apps api,web --no-desktop --env --install
pnpm kit generate api-domain projects --table
pnpm kit generate api-domain tasks --table
```

The rest was written by hand. The scaffolder's `.github`, `.agents` and `.claude` folders were
removed, since they only work at the root of a repository. Everything else a new project gets is
still here, and its conventions are in [`AGENTS.md`](AGENTS.md).

## Try it yourself

Three changes to practise on, from small to larger:

1. Rename a task: let `PATCH /v1/tasks/:id` accept a `title` too.
2. Give tasks a due date, and show the late ones first.
3. Show how many tasks are left beside each project in the list.

Run `pnpm check` when you are done.
