---
title: 'Desktop app'
description: 'Ship the web app as a native window on macOS, Windows and Linux, with sign-in that works there.'
section: 'Apps'
order: 1
---

`apps/web/src-tauri` wraps the web app in a native window with [Tauri 2](https://v2.tauri.app). It
is the same React code and the same build, shown by the operating system's own web view, so there is
no second frontend and no bundled browser.

## Run it

Install Rust with `rustup` and Tauri's
[prerequisites](https://v2.tauri.app/start/prerequisites/) for your system. With the API running:

```sh
pnpm --filter @my-app/web desktop:dev
```

The window loads the Vite dev server, so changes appear as you save.

## Build an installer

```sh
pnpm --filter @my-app/web desktop:build
```

The installers land in `apps/web/src-tauri/target/release/bundle/`. Tauri builds for the system it
runs on, so each platform needs its own machine or CI runner.

Three addresses are fixed at build time:

| Variable           | Why the desktop build needs it                                               |
| ------------------ | ---------------------------------------------------------------------------- |
| `VITE_API_URL`     | the API the app talks to                                                     |
| `VITE_STORAGE_URL` | the bucket uploads go to                                                     |
| `VITE_WEB_URL`     | your web app, for links in emails: they open in a browser, not in the window |

## Sign-in

The window's own address is `tauri://localhost`, or `http://tauri.localhost` on Windows. To the API
that is another site, and macOS drops cookies from other sites. So the desktop app signs in with a
token instead: the API returns it in a header, the app stores it and sends it as
`Authorization: Bearer`. A browser never does this and keeps its cookie.

This needs nothing from you except that both addresses stay in the API's `TRUSTED_ORIGINS`, and in
the bucket's [CORS rules](/docs/file-uploads/) for uploads.

Some sign-in methods are hidden there, since they cannot work: passkeys, which refuse the window's
address, magic links, which open the browser and sign that in instead, and Google, Apple and GitHub,
which need a real browser too.

The token is kept in the web view's `localStorage`. If your app holds sensitive data, move it to the
system keychain with a Tauri plugin.

## Code that differs

Ask `isDesktop()` from `lib/desktop.utils.ts`. For styles, `mac-window:` applies only in the macOS
window, where the page header doubles as the title bar and leaves room for the three window buttons.

## Native features

The window starts with no access to the machine beyond dragging and zooming itself. To read files or
show notifications, add the Tauri plugin and list its permission in
`src-tauri/capabilities/default.json`.

## Before you ship

- **Name and identifier**: check `productName` and `identifier` in `tauri.conf.json`. The identifier
  should not change after the first release.
- **Icon**: edit `src-tauri/app-icon.svg`, then run
  `pnpm --filter @my-app/web exec tauri icon src-tauri/app-icon.svg`.
- **Signing**: not set up. Without it, macOS and Windows warn people who open the app.
- **Updates**: not set up either. Tauri's updater plugin is the usual way.

The [web README](https://github.com/HadiHz88/stack88/blob/master/apps/web/README.md) has the details
of the window itself.
