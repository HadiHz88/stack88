# Security policy

## Reporting a vulnerability

Report it privately through GitHub:
[**Report a vulnerability**](https://github.com/HadiHz88/stack88/security/advisories/new) under the
repository's Security tab. Only the maintainers see the report, and the discussion, the fix and the
advisory are prepared in that private thread.

Please include:

- what is affected: an app (`apps/api`, `apps/web`, …), a package, or the `@stack88/create`
  scaffolder;
- the steps or a minimal proof of concept that shows it;
- the impact you expect, and the version or commit you tested.

Keep the details private until the fix is released. The advisory credits you unless you would rather
not be named.

## What is in scope

- The template's own code and defaults on the latest release: authentication and sessions, the
  API's guards, validation, rate limiting and storage, the web and desktop clients, and the
  configuration a new project starts from.
- `@stack88/create`, the scaffolder published to npm.

A vulnerability in a dependency belongs with that project first; Dependabot brings the fixed version
here once it is released. A project created from this template belongs to its authors, so report an
issue in one of them to its maintainers, and here too if the template introduced it.

## Supported versions

Fixes land in the next release only; earlier releases are not patched. A project created from the
template is a copy and does not update itself, so the advisory names the files the fix changes for
existing projects to apply by hand.
