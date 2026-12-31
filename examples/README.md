# Examples

Small apps made with stack88, to read and to run.

| Example                              | What it shows                                                            |
| ------------------------------------ | ------------------------------------------------------------------------ |
| [`project-manager`](project-manager) | Projects and tasks: two related tables, ownership, forms and paged lists |

Each example is a complete project with its own lockfile. The root workspace does not include it, so
install and run it from its own folder. New projects do not get this directory.

## Working on an example

- Keep it small. An example shows one idea well.
- Create it with the published scaffolder, `pnpm create @stack88`, and `kit`, as a user would.
- Run `pnpm check` inside its folder. The `Examples` workflow runs the same check when a pull request
  changes `examples/`, and before a release.
- After a release that changes the template, scaffold the project again, copy the example's own files
  over it, and commit the two steps separately, so the second one shows only the example.
