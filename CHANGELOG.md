# Changelog

## [0.18.0](https://github.com/HadiHz88/stack88/compare/v0.17.1...v0.18.0) (2026-12-29)


### Features

* **api:** add a command that makes the first admin ([#245](https://github.com/HadiHz88/stack88/issues/245)) ([2c6a7f7](https://github.com/HadiHz88/stack88/commit/2c6a7f721e3df6e4185e7cf29b6522457f164850))
* give coding agents the better-auth docs server ([#248](https://github.com/HadiHz88/stack88/issues/248)) ([5a2ef36](https://github.com/HadiHz88/stack88/commit/5a2ef3630b1b57856513887292ae836856fab565))
* let people sign in with Apple ([#249](https://github.com/HadiHz88/stack88/issues/249)) ([28beb01](https://github.com/HadiHz88/stack88/commit/28beb013001b742abe87b82ab4d8da59f06d7f4d))
* let people sign in with Google or GitHub ([#243](https://github.com/HadiHz88/stack88/issues/243)) ([8afe0ce](https://github.com/HadiHz88/stack88/commit/8afe0cec73d598c26c1e4efb16779e8066fdf836))
* refuse passwords found in known data leaks ([#252](https://github.com/HadiHz88/stack88/issues/252)) ([1fab879](https://github.com/HadiHz88/stack88/commit/1fab8796e7d2a9b5773ae4f9656957517b4c7047))


### Bug Fixes

* **api:** leave no half-made account when a sign-up fails ([#250](https://github.com/HadiHz88/stack88/issues/250)) ([86c4fe1](https://github.com/HadiHz88/stack88/commit/86c4fe159fd227d0b00a1c5fb28019ebc4e6122a))
* **create:** keep the files the API needs when the posts example is left out ([#244](https://github.com/HadiHz88/stack88/issues/244)) ([7dcdb1c](https://github.com/HadiHz88/stack88/commit/7dcdb1c7cdbf4823556e175f55d2163c43c63e92))

## [0.17.1](https://github.com/HadiHz88/stack88/compare/v0.17.0...v0.17.1) (2026-12-29)


### Bug Fixes

* **deps:** bump node-forge to 1.5.0 and refresh minor versions ([#235](https://github.com/HadiHz88/stack88/issues/235)) ([a8c1d74](https://github.com/HadiHz88/stack88/commit/a8c1d74b43d097c465f2d5f52ad94aff52bb7f04))

## [0.17.0](https://github.com/HadiHz88/stack88/compare/v0.16.0...v0.17.0) (2026-12-25)


### Features

* add a browser tab icon to the web apps ([#229](https://github.com/HadiHz88/stack88/issues/229)) ([0b6c133](https://github.com/HadiHz88/stack88/commit/0b6c1330d417fe8878b84bcf31baa5640f20b34e))
* **docs:** open a ui area with a page per component ([#212](https://github.com/HadiHz88/stack88/issues/212)) ([3389d47](https://github.com/HadiHz88/stack88/commit/3389d47d4dc540c3cf36163d528a18a10486e373))
* **ui:** write every text style once, by role ([#222](https://github.com/HadiHz88/stack88/issues/222)) ([af64fb5](https://github.com/HadiHz88/stack88/commit/af64fb5b0c816a18682ffb49b674a937dbd7039b))


### Code Refactoring

* **mobile:** move sign-out into a hook ([#214](https://github.com/HadiHz88/stack88/issues/214)) ([c3eba86](https://github.com/HadiHz88/stack88/commit/c3eba867dbda98cb9779caee800053badfa5a744))

## [0.16.0](https://github.com/HadiHz88/stack88/compare/v0.15.1...v0.16.0) (2026-12-24)


### Features

* let people change their email and delete their account ([#205](https://github.com/HadiHz88/stack88/issues/205)) ([0ec3454](https://github.com/HadiHz88/stack88/commit/0ec34543eb2ee16c6b70a5820a79c7c7e715c1a4))
* **web:** make browser crashes reportable and show the request ID on error pages ([#203](https://github.com/HadiHz88/stack88/issues/203)) ([4d57bb1](https://github.com/HadiHz88/stack88/commit/4d57bb15a43bd1b91f71162affb610b075716d3e))

## [0.15.1](https://github.com/HadiHz88/stack88/compare/v0.15.0...v0.15.1) (2026-12-24)


### Bug Fixes

* **api:** log every request and make the Redis counter atomic ([#188](https://github.com/HadiHz88/stack88/issues/188)) ([9ffc047](https://github.com/HadiHz88/stack88/commit/9ffc047b741fe99cb92248904b6695b97d33432c))
* **web:** stop when the dev port is taken, and document busy ports ([#192](https://github.com/HadiHz88/stack88/issues/192)) ([fdab112](https://github.com/HadiHz88/stack88/commit/fdab1129618989afb878403c41be8a8d6f750a0e))


### Code Refactoring

* **api:** remove duplicated helpers and checks that cannot fail ([#190](https://github.com/HadiHz88/stack88/issues/190)) ([025f27d](https://github.com/HadiHz88/stack88/commit/025f27d207fdbaf5b977bf5107ae077032166b43))
* **cli:** generate a mapper spec, not a spec that fakes the database ([#189](https://github.com/HadiHz88/stack88/issues/189)) ([98ae84c](https://github.com/HadiHz88/stack88/commit/98ae84c99a2b8c6ac3390a491ae64012b6d928db))

## [0.15.0](https://github.com/HadiHz88/stack88/compare/v0.14.0...v0.15.0) (2026-12-23)


### Features

* add a posts and categories example, kept with --example ([#147](https://github.com/HadiHz88/stack88/issues/147)) ([ec399a7](https://github.com/HadiHz88/stack88/commit/ec399a734bb6f76504cb20649c448fceadb391d2))
* **api:** publish scheduled posts and delete unused uploads ([#155](https://github.com/HadiHz88/stack88/issues/155)) ([fcf7cc2](https://github.com/HadiHz88/stack88/commit/fcf7cc270959e358a7cb3e93c0f0d6fc7ac5e8b1))
* **api:** send emails through an outbox and run nightly jobs once ([#157](https://github.com/HadiHz88/stack88/issues/157)) ([5b3b609](https://github.com/HadiHz88/stack88/commit/5b3b6098d9f9cd5886fff3281eaf77994500f0b8))
* **api:** serve routes from their contracts with @Endpoint ([#164](https://github.com/HadiHz88/stack88/issues/164)) ([ca72444](https://github.com/HadiHz88/stack88/commit/ca72444f5ea5c027ff757561c91d6d3e3a83b45c))
* **auth:** ask for two-step verification after email codes and links ([#181](https://github.com/HadiHz88/stack88/issues/181)) ([08ed1bb](https://github.com/HadiHz88/stack88/commit/08ed1bb4387a31b4bc3f9d6755b3f8b70fe220c3))
* **contracts:** add a timeout, async headers and stricter queries to the client ([#163](https://github.com/HadiHz88/stack88/issues/163)) ([2a6d4b1](https://github.com/HadiHz88/stack88/commit/2a6d4b15778b3b4e37d2d96f31b756e9ca119f58))
* **docs:** show the UI components live ([#172](https://github.com/HadiHz88/stack88/issues/172)) ([9decdcc](https://github.com/HadiHz88/stack88/commit/9decdcce994acf0137237ddc29c53fd04a7a66ea))
* let a post have a cover image ([#159](https://github.com/HadiHz88/stack88/issues/159)) ([ba64dbb](https://github.com/HadiHz88/stack88/commit/ba64dbbfa6d9100479d3ca5b14d9c4d05f719476))
* search categories with a combobox ([#149](https://github.com/HadiHz88/stack88/issues/149)) ([6627eae](https://github.com/HadiHz88/stack88/commit/6627eaecd619681f9f82c250fa2007c8c9444c5f))
* **ui:** add switch, number, one-time code and select fields ([#150](https://github.com/HadiHz88/stack88/issues/150)) ([0d96671](https://github.com/HadiHz88/stack88/commit/0d96671d196db4482f2f671ebcede144581d76c6))
* **ui:** label toasts and style their actions ([#154](https://github.com/HadiHz88/stack88/issues/154)) ([8f89576](https://github.com/HadiHz88/stack88/commit/8f895760b8f639ef916554b1c17e7a9e1f2c202c))
* **web:** schedule a post from its form ([#160](https://github.com/HadiHz88/stack88/issues/160)) ([3c8d475](https://github.com/HadiHz88/stack88/commit/3c8d4752dca2de989f926188aa73606680b50bde))
* **web:** search the category filter and publish with a switch ([#153](https://github.com/HadiHz88/stack88/issues/153)) ([aab5401](https://github.com/HadiHz88/stack88/commit/aab54017a408b5151a99b2bc6eec1c4dd34a2fbf))
* **web:** show breadcrumbs above every page ([#152](https://github.com/HadiHz88/stack88/issues/152)) ([f39d209](https://github.com/HadiHz88/stack88/commit/f39d20924c32b88ce45ec6eca34c4ba554a80d45))
* **web:** slide the current-page marker and split settings into tabs ([#151](https://github.com/HadiHz88/stack88/issues/151)) ([3c85046](https://github.com/HadiHz88/stack88/commit/3c850466ee74fe22fec4b16478dcad578b828b64))


### Bug Fixes

* **create:** cut the docs site from the skills new projects get ([#175](https://github.com/HadiHz88/stack88/issues/175)) ([24a1f0b](https://github.com/HadiHz88/stack88/commit/24a1f0b6a7069486dc61fe03df29e4e759351711))
* **create:** keep knip passing in projects without a Tailwind app ([#146](https://github.com/HadiHz88/stack88/issues/146)) ([2966d47](https://github.com/HadiHz88/stack88/commit/2966d4737e9c2a81e48a8ccb3e259bf3176c607d))
* **deps:** override plist to a version without the parser flaw ([#161](https://github.com/HadiHz88/stack88/issues/161)) ([ad8d280](https://github.com/HadiHz88/stack88/commit/ad8d280aebd48cd6b41e271c1208ce619f30cfbe))
* **mobile:** show sign-in errors in the app's language ([#176](https://github.com/HadiHz88/stack88/issues/176)) ([f7b3117](https://github.com/HadiHz88/stack88/commit/f7b3117a55741334d325b001172a82838d7db493))
* show translated copy when the API cannot be reached ([#162](https://github.com/HadiHz88/stack88/issues/162)) ([b092387](https://github.com/HadiHz88/stack88/commit/b092387645dea8f78e690b6f4e9d87448765d383))
* **web:** keep the QR code test independent of the project name ([#156](https://github.com/HadiHz88/stack88/issues/156)) ([18360c1](https://github.com/HadiHz88/stack88/commit/18360c185475cfb923671daca31ad4f32b2c7705))


### Code Refactoring

* fail the typecheck when an app misses a language ([#180](https://github.com/HadiHz88/stack88/issues/180)) ([86c9b4b](https://github.com/HadiHz88/stack88/commit/86c9b4bea108b5b304e91776e7b219c97679e2a9))

## [0.14.0](https://github.com/HadiHz88/stack88/compare/v0.13.1...v0.14.0) (2026-12-21)


### Features

* **create:** publish the scaffolder as @stack88/create ([#142](https://github.com/HadiHz88/stack88/issues/142)) ([9452ef4](https://github.com/HadiHz88/stack88/commit/9452ef47684a67abfa8d8dbcdf71168330f153ad))


### Bug Fixes

* **deps:** move picomatch and semver to their patched releases ([#139](https://github.com/HadiHz88/stack88/issues/139)) ([40c8102](https://github.com/HadiHz88/stack88/commit/40c81028f236728dc1c25e397a0bea42b13e3bd9))

## [0.13.1](https://github.com/HadiHz88/stack88/compare/v0.13.0...v0.13.1) (2026-12-18)


### Bug Fixes

* align agent guidance with the code and keep template-only text out of new projects ([#128](https://github.com/HadiHz88/stack88/issues/128)) ([b0803d5](https://github.com/HadiHz88/stack88/commit/b0803d5a47b593c40942952c3dcbb1aabad14411))
* **api:** send auth emails after the reply, require an origin URL, hide the auth secret ([#131](https://github.com/HadiHz88/stack88/issues/131)) ([1a7a3e7](https://github.com/HadiHz88/stack88/commit/1a7a3e7622650eb7732504cb86791788ecb81c31))
* **api:** trust only Nest's client IP, valid new names and avatar reads ([#126](https://github.com/HadiHz88/stack88/issues/126)) ([b98dd2f](https://github.com/HadiHz88/stack88/commit/b98dd2fc655643053d2b79ad2d10f2a7356bce50))
* **packages:** table search and range, confirm dialog, endpoint options, plural parity, role lint ([#130](https://github.com/HadiHz88/stack88/issues/130)) ([b5d92b0](https://github.com/HadiHz88/stack88/commit/b5d92b06deacffd54307aa9058ed0c0170e744b1))
* **web:** repair retry and desktop reset, unify auth errors, tidy users views ([#127](https://github.com/HadiHz88/stack88/issues/127)) ([47642c7](https://github.com/HadiHz88/stack88/commit/47642c7b542a99aca4a2f3c3c48fd6e0f79ee27a))


### Code Refactoring

* **api:** split users into use-case folders with mappers ([#125](https://github.com/HadiHz88/stack88/issues/125)) ([46589cd](https://github.com/HadiHz88/stack88/commit/46589cd1d7f6c8666ce4836f5d9e00eb2165f1db))
* move to TypeScript 7.1.2 and port kit to its native API ([#132](https://github.com/HadiHz88/stack88/issues/132)) ([fb3c22c](https://github.com/HadiHz88/stack88/commit/fb3c22cb7c1f05fce449b33226a2b7f1819763ff))

## [0.13.0](https://github.com/HadiHz88/stack88/compare/v0.12.0...v0.13.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **api:** rename BETTER_AUTH_URL to API_PUBLIC_URL ([#121](https://github.com/HadiHz88/stack88/issues/121))

### Features

* **api:** add pagination helpers ([#119](https://github.com/HadiHz88/stack88/issues/119)) ([94cc727](https://github.com/HadiHz88/stack88/commit/94cc727560ef319110f48be8683fdec6e3e40881))
* **api:** own the user record in the users module ([#120](https://github.com/HadiHz88/stack88/issues/120)) ([a4f2678](https://github.com/HadiHz88/stack88/commit/a4f267812b9420fcc4613321be500b6d0c76dab7))


### Code Refactoring

* **api:** rename BETTER_AUTH_URL to API_PUBLIC_URL ([#121](https://github.com/HadiHz88/stack88/issues/121)) ([ac37bc7](https://github.com/HadiHz88/stack88/commit/ac37bc7c4f58d40be8b230bf950c6cc717a99be9))

## [0.12.0](https://github.com/HadiHz88/stack88/compare/v0.11.0...v0.12.0) (2026-12-11)


### Features

* **docs:** add view transitions and a new footer ([#107](https://github.com/HadiHz88/stack88/issues/107)) ([b9b3c42](https://github.com/HadiHz88/stack88/commit/b9b3c42764e1ac55772672a39623639543ab172c))


### Bug Fixes

* **docs:** load fonts before the first paint ([#108](https://github.com/HadiHz88/stack88/issues/108)) ([e9c0be7](https://github.com/HadiHz88/stack88/commit/e9c0be7be8f2e5a1082ce7ac533a48618a83583e))
* **docs:** reword the arabic copy to read naturally ([#109](https://github.com/HadiHz88/stack88/issues/109)) ([9d2942d](https://github.com/HadiHz88/stack88/commit/9d2942d7d6ce9a9e57ce1c72b4621f987fd139b4))

## [0.11.0](https://github.com/HadiHz88/stack88/compare/v0.10.1...v0.11.0) (2026-12-10)


### Features

* **docs:** draw folder structures as file trees with icons ([#102](https://github.com/HadiHz88/stack88/issues/102)) ([ccc1da1](https://github.com/HadiHz88/stack88/commit/ccc1da1bd46eea17a777a8dbaca3855a9143cb8e))


### Bug Fixes

* **docs:** keep the lesson controls and text from shifting between steps ([#101](https://github.com/HadiHz88/stack88/issues/101)) ([638f687](https://github.com/HadiHz88/stack88/commit/638f6877790cbc2b2b34b8cda95c991fc616742d))

## [0.10.1](https://github.com/HadiHz88/stack88/compare/v0.10.0...v0.10.1) (2026-12-09)


### Documentation

* **docs:** add illustrated isometric lessons to the docs ([#95](https://github.com/HadiHz88/stack88/issues/95)) ([1732029](https://github.com/HadiHz88/stack88/commit/17320295f8f70c7a2c2e33bca3a9928429ce9d4b))


### Continuous Integration

* release on every commit type ([#96](https://github.com/HadiHz88/stack88/issues/96)) ([7c71093](https://github.com/HadiHz88/stack88/commit/7c710936078d5d064279f13a3a4d09f5c05699fc))
* skip pull request runs that repeat a push run ([#90](https://github.com/HadiHz88/stack88/issues/90)) ([370e18e](https://github.com/HadiHz88/stack88/commit/370e18e3b2272f58fb421c2486e7870ab941ead0))


### Miscellaneous Chores

* add a pre-commit hook with husky and lint-staged ([#92](https://github.com/HadiHz88/stack88/issues/92)) ([44ec33e](https://github.com/HadiHz88/stack88/commit/44ec33edf3360d84ed382ae1148385f93feb4cd6))
* move most workspaces to typescript 7.1 rc ([#91](https://github.com/HadiHz88/stack88/issues/91)) ([4fa902c](https://github.com/HadiHz88/stack88/commit/4fa902cdb51575dc7a6886cae60dcfb6686a7130))

## [0.10.0](https://github.com/HadiHz88/stack88/compare/v0.9.0...v0.10.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* run storage on S3 everywhere, with RustFS locally ([#84](https://github.com/HadiHz88/stack88/issues/84))

### Features

* **api:** render auth emails with react email ([#82](https://github.com/HadiHz88/stack88/issues/82)) ([8a9a46f](https://github.com/HadiHz88/stack88/commit/8a9a46fc7b1a576639f8c07aad1e0ac0cbf8cafd))
* run storage on S3 everywhere, with RustFS locally ([#84](https://github.com/HadiHz88/stack88/issues/84)) ([38676d2](https://github.com/HadiHz88/stack88/commit/38676d28dbb526d72840238dc88be53ff691275d))
* **web:** let users change their profile image ([#83](https://github.com/HadiHz88/stack88/issues/83)) ([271d52e](https://github.com/HadiHz88/stack88/commit/271d52ec847224b058a8502a73ef0300b94f3fb3))


### Bug Fixes

* **api:** send each auth email once when the mailer retries ([eed8feb](https://github.com/HadiHz88/stack88/commit/eed8feb198ac60fb3c83e9942df7e5204536bfd3))

## [0.9.0](https://github.com/HadiHz88/stack88/compare/v0.8.0...v0.9.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* require Node 26 ([#74](https://github.com/HadiHz88/stack88/issues/74))

### chore

* require Node 26 ([#74](https://github.com/HadiHz88/stack88/issues/74)) ([94d0363](https://github.com/HadiHz88/stack88/commit/94d03637bcc88d325f1c54006d9698ac16cbcb08))


### Features

* **auth:** add email codes, passkeys, two-factor, magic links and configurable sign-in methods ([#73](https://github.com/HadiHz88/stack88/issues/73)) ([e75cead](https://github.com/HadiHz88/stack88/commit/e75cead33048a96dda254d5127c97812f3300a25))


### Bug Fixes

* **create:** ask for the project name once ([#72](https://github.com/HadiHz88/stack88/issues/72)) ([f492a38](https://github.com/HadiHz88/stack88/commit/f492a38b8ed7ee3a12673a5bbcd1ccc8bdbee428))

## [0.8.0](https://github.com/HadiHz88/stack88/compare/v0.7.0...v0.8.0) (2026-12-07)


### Features

* **docs:** add a dark theme and restyle the footer, schema flow and prose ([#60](https://github.com/HadiHz88/stack88/issues/60)) ([7794424](https://github.com/HadiHz88/stack88/commit/77944243e526f089ae5cb9851d294f53cee1cc81))

## [0.7.0](https://github.com/HadiHz88/stack88/compare/v0.6.2...v0.7.0) (2026-12-07)


### Features

* **create:** show a progress bar while installing dependencies ([#59](https://github.com/HadiHz88/stack88/issues/59)) ([4119f06](https://github.com/HadiHz88/stack88/commit/4119f06601c05c7de02531be62bd93d596c25181))

## [0.6.2](https://github.com/HadiHz88/stack88/compare/v0.6.1...v0.6.2) (2026-12-07)


### Code Refactoring

* **api:** own the session types and document the auth seam ([#58](https://github.com/HadiHz88/stack88/issues/58)) ([93e9f84](https://github.com/HadiHz88/stack88/commit/93e9f84280441e58ecbfb4b2d91801fdf7795fa5))

## [0.6.1](https://github.com/HadiHz88/stack88/compare/v0.6.0...v0.6.1) (2026-12-06)


### Bug Fixes

* **create:** keep the terminal in raw mode between prompts ([#49](https://github.com/HadiHz88/stack88/issues/49)) ([aeddfa4](https://github.com/HadiHz88/stack88/commit/aeddfa48e488e61fafd14bd9a597aa0c333e4a86))
* **tooling:** require react 19.3 for ink 8 ([#37](https://github.com/HadiHz88/stack88/issues/37)) ([aeddfa4](https://github.com/HadiHz88/stack88/commit/aeddfa48e488e61fafd14bd9a597aa0c333e4a86))

## [0.6.0](https://github.com/HadiHz88/stack88/compare/v0.5.0...v0.6.0) (2026-12-06)


### Features

* **docs:** rename apps/website to apps/docs and add motion and the tutorial ([#46](https://github.com/HadiHz88/stack88/issues/46)) ([4c8c38b](https://github.com/HadiHz88/stack88/commit/4c8c38bfe3baa31b17129a6edcb5281fb7f29db8))

## [0.5.0](https://github.com/HadiHz88/stack88/compare/v0.4.0...v0.5.0) (2026-12-05)


### Features

* **showcase:** add a localized 404 page and SEO tags ([#40](https://github.com/HadiHz88/stack88/issues/40)) ([e619642](https://github.com/HadiHz88/stack88/commit/e619642e65395970828277b634f6f23392d4b6ac))
* **showcase:** localize routes with astro-localized-routes ([#38](https://github.com/HadiHz88/stack88/issues/38)) ([780f1c1](https://github.com/HadiHz88/stack88/commit/780f1c1fafda180848a686bfdc8ddf5fa30830dd))
* **website:** add the docs ([#43](https://github.com/HadiHz88/stack88/issues/43)) ([d4e160f](https://github.com/HadiHz88/stack88/commit/d4e160f5fc3c7f9221dc20b8c731277e9483e7ec))
* **website:** add the template's own site ([#41](https://github.com/HadiHz88/stack88/issues/41)) ([f7f038e](https://github.com/HadiHz88/stack88/commit/f7f038ee757083a68ad64a9f4c7c9bb24b852fea))

## [0.4.0](https://github.com/HadiHz88/stack88/compare/v0.3.0...v0.4.0) (2026-12-04)


### Features

* add the kit cli and the create-monostack-kit scaffolder ([4344e56](https://github.com/HadiHz88/stack88/commit/4344e56c053d163498f5d4aa938909b1ee2d1e7e))
* **api:** send arabic emails right to left ([308cf9b](https://github.com/HadiHz88/stack88/commit/308cf9bfcc95a4b302fd33dd32b1b6572a3c69f1))
* **api:** translate error and validation messages ([dacd082](https://github.com/HadiHz88/stack88/commit/dacd0822860b9563eac06a405ff1abf819da54b1))
* **cli:** add the kit cli with an api-domain generator ([34ea5f5](https://github.com/HadiHz88/stack88/commit/34ea5f5ab5b60834ec14923010bf4d557675481d))
* **create:** add the create-monostack-kit scaffolder ([7008d20](https://github.com/HadiHz88/stack88/commit/7008d20c9a408f84a8a249c4168630199685ba53))
* **i18n:** add arabic with right-to-left direction ([612d5f5](https://github.com/HadiHz88/stack88/commit/612d5f57793fb2399e69ef21221b16714d4f7b06))
* **i18n:** add the errors namespace for api error messages ([1e152d9](https://github.com/HadiHz88/stack88/commit/1e152d909ab3bcb22492e3a2173ff46311f0e0cc))
* **mobile:** load the arabic catalogs ([325f8c7](https://github.com/HadiHz88/stack88/commit/325f8c7d0f77292d523073ce96aff16ff0b9376d))
* **schemas:** add the bad request and too many requests error codes ([31b6b37](https://github.com/HadiHz88/stack88/commit/31b6b37e0054c12c7946187d78bb731835bbc239))
* **showcase:** restyle the site and add arabic right to left ([bb5d650](https://github.com/HadiHz88/stack88/commit/bb5d650534571754557431018cd747d3fbb87ee5))
* **tailwind-config:** fall back to noto sans arabic ([55d5d57](https://github.com/HadiHz88/stack88/commit/55d5d578d3af0fca8a18dcdf7f7bb18f0b188084))
* translate api error messages ([33e7dd6](https://github.com/HadiHz88/stack88/commit/33e7dd6950be6dc4409031546ce5749bae3c0d88))
* **ui:** add a dialog, radio cards and a direction provider ([7a8d188](https://github.com/HadiHz88/stack88/commit/7a8d188300cfa2ef8d510932728f64d0cac7d006))
* **web:** add admin bulk actions and arabic right-to-left support ([99cfc44](https://github.com/HadiHz88/stack88/commit/99cfc447651af1d6cb4dcaca6940e93b79ee5a12))

### Bug Fixes

* **create:** drop the showcase launch entry with the showcase ([e152eaf](https://github.com/HadiHz88/stack88/commit/e152eafca91353a33a1f554c7dcc4f95f217cbb2))
* keep tooling build output out of depcruise ([52fc80e](https://github.com/HadiHz88/stack88/commit/52fc80eba5a839a4ec5ce86f6d712cfc2abe030e))
* **table:** let the selection actions wrap ([359e86d](https://github.com/HadiHz88/stack88/commit/359e86d2358a643b716f8e899e705b7ff5468b5d))

## [0.3.0](https://github.com/HadiHz88/stack88/compare/v0.2.0...v0.3.0) (2026-12-04)


### Features

* add a Tauri desktop app with bearer-token auth ([d25266f](https://github.com/HadiHz88/stack88/commit/d25266f99f041f6a9dd9dfee53c3c1e90c0909d9))
* **api:** issue bearer session tokens through better-auth ([085e6b8](https://github.com/HadiHz88/stack88/commit/085e6b8f599f73b2f6407d8a61d56830d94b01eb))
* **api:** trust the tauri webview origins for cors and csrf ([9fee6ed](https://github.com/HadiHz88/stack88/commit/9fee6edc582ff48a434b1eb728aa942f20719527))
* **table:** add a tanstack table package with url-backed server state ([8887f3e](https://github.com/HadiHz88/stack88/commit/8887f3e8d14d5fb75bcd518311793396d5fbeedf))
* **table:** name the row in its select checkbox label ([4ef7522](https://github.com/HadiHz88/stack88/commit/4ef752213f3522fffe1e3b618e1db8d8265953a9))
* **ui:** add a confirm dialog and a table recipe ([0e529fa](https://github.com/HadiHz88/stack88/commit/0e529fa52b3189a987fe5025aafc3bf64bf04c02))
* **ui:** add a password field and a link recipe ([be46510](https://github.com/HadiHz88/stack88/commit/be46510bfea6bf91df843c682905ea07718dccc8))
* **ui:** add checkbox, search, filter menu, pagination and sort primitives ([69707dd](https://github.com/HadiHz88/stack88/commit/69707dd7e39a6da9fa02377641bc6bdbbacd22e0))
* **web:** add a tauri 2 desktop shell ([5f272d9](https://github.com/HadiHz88/stack88/commit/5f272d949de61550e95d3d5a4fc38e05e367f867))
* **web:** add the app header with nav and account menu ([7a901dd](https://github.com/HadiHz88/stack88/commit/7a901ddd0f0a19c3f3586111a495d292ab7809c7))
* **web:** authenticate the desktop app with a bearer token ([ac2bdc8](https://github.com/HadiHz88/stack88/commit/ac2bdc89bf96014aefde2432a25c59872c109b94))
* **web:** give the desktop app an overlay title bar and a grid-sized icon ([ada9c8e](https://github.com/HadiHz88/stack88/commit/ada9c8ec0802181db8e07a73c8cb01a1d208d397))
* **web:** mirror page titles in the desktop title bar ([d837dc8](https://github.com/HadiHz88/stack88/commit/d837dc8fc43a8174d855a993c930940d90178619))
* **web:** move the admin users list onto the table package ([0268abf](https://github.com/HadiHz88/stack88/commit/0268abf9f940f559a42d3bc4868f90dbdbdb33e4))
* **web:** redesign the settings and admin pages ([f200e8f](https://github.com/HadiHz88/stack88/commit/f200e8f388ee946b9807dc73a201c592a0ff68b8))
* **web:** redesign the sign-in pages ([c35babd](https://github.com/HadiHz88/stack88/commit/c35babd3c6e4aa834774872fabe4755e501ba7ef))

### Bug Fixes

* **web:** add a header with a way home to the dev pages ([4e4a886](https://github.com/HadiHz88/stack88/commit/4e4a886638859a3bc82dd0ecb0f68ec9400a71c1))
* **web:** show form errors under the react compiler and localize auth errors ([daa213b](https://github.com/HadiHz88/stack88/commit/daa213b808bb6c9bcaca23dc07907ea219105b54))
* **web:** turn off elastic overscroll in the desktop app ([9fafab0](https://github.com/HadiHz88/stack88/commit/9fafab05c22e5d7fb7159aeaa8f90338aed84eb3))

## [0.2.0](https://github.com/HadiHz88/stack88/compare/v0.1.0...v0.2.0) (2026-12-04)


### Features

* **i18n:** add EN/FR translations for account settings and sessions ([d253a7f](https://github.com/HadiHz88/stack88/commit/d253a7f1948e555197fbfc677a4e5e7df8f0eb67))
* **i18n:** add EN/FR translations for admin users and session toasts ([ad63b93](https://github.com/HadiHz88/stack88/commit/ad63b930556946bd378e7c0334d230f42788ee83))
* **tailwind-config:** add the purple theme with palette ramps and role tokens ([cde52f2](https://github.com/HadiHz88/stack88/commit/cde52f23f0c1301845c44cddf7ed2d8f4afebcde))
* **theme:** add light/dark tokens and theme i18n keys ([670669d](https://github.com/HadiHz88/stack88/commit/670669d3c27137451ff97bdae41a02be0fd83978))
* **theme:** extend semantic tokens, dark variant, and base ergonomics ([b5c8c04](https://github.com/HadiHz88/stack88/commit/b5c8c04062f263116d75b36bd03040d03ef510e2))
* **ui:** add Toaster and toast backed by sonner ([f2cba76](https://github.com/HadiHz88/stack88/commit/f2cba7665d6e43f7a0e6629637032ab383f8153b))
* **ui:** build Base UI primitive kit and component tests ([0a6918d](https://github.com/HadiHz88/stack88/commit/0a6918d59aa0ed002b745cc981f647a3449798fd))
* **ui:** expose phosphor icons through @monostack-kit/ui/icons ([b9499f5](https://github.com/HadiHz88/stack88/commit/b9499f5bb7454fe251cb27038dffa30d5143f1eb))
* **ui:** restyle primitives with raised buttons and recessed inputs ([33a52f3](https://github.com/HadiHz88/stack88/commit/33a52f30f89f26e8b4df770e722fc1158ee87341))
* **web:** add a dev-only /ui catalogue of primitives and tokens ([9689390](https://github.com/HadiHz88/stack88/commit/968939097bbc4cae2bde1444c4b6d98f1abe6a88))
* **web:** add account settings page with profile, password, and sessions ([15653e7](https://github.com/HadiHz88/stack88/commit/15653e7a4aab448fe52cfe90e04df2ef4d72a047))
* **web:** add toast notifications and /admin user management route ([707f9af](https://github.com/HadiHz88/stack88/commit/707f9af1eb18273378e2e6f90003e1f75d9738a0))
* **web:** add zustand theme store and pre-paint theme toggle ([79fd7b2](https://github.com/HadiHz88/stack88/commit/79fd7b2f26b976fcd266eaff5ad1e47f64b6798a))

### Bug Fixes

* **web:** sync locale via useSyncExternalStore and harden post-auth navigation ([987b753](https://github.com/HadiHz88/stack88/commit/987b75351ab0a9c8b9791fff2cebf4d39c5a0957))

## 0.1.0 (2026-12-02)


### Features

* add shared i18n and REST contracts packages ([ca6f0c1](https://github.com/HadiHz88/stack88/commit/ca6f0c1f70c00247140d30cdb0b480a1c8c70fc1))
* **api:** adopt official nestjs drizzle, cache, mail, storage, terminus, and throttler modules ([1bd7c23](https://github.com/HadiHz88/stack88/commit/1bd7c23d4d947351da176e483f124784de9fa1ac))
* **api:** migrate to platform-node, better-auth module, scalar docs, and nest 12 dx ([bef5946](https://github.com/HadiHz88/stack88/commit/bef594672176bb540581eacef2de3253e983f258))
* **api:** split drizzle schema, add v1 versioning, wire mail/storage, and add pglite smoke suite ([9bd3532](https://github.com/HadiHz88/stack88/commit/9bd35329f2953427003e3f5ad4121325cb694738))
* **i18n:** add shared auth catalogs and typed translator helpers ([5362c6a](https://github.com/HadiHz88/stack88/commit/5362c6ad194bbb5f2a38f953405e57306e57d369))
* **mobile:** wire better-auth expo, contracts, i18n, auth/profile screens, and tests ([b9cb50b](https://github.com/HadiHz88/stack88/commit/b9cb50b2020f1f0a7b160d5b5c9fd79cb396cfe3))
* **oxlint-config:** add strict presets and architecture lint plugin ([5c448d8](https://github.com/HadiHz88/stack88/commit/5c448d8211cb3f7308cb0266fa9075eec2e23f5f))
* **web:** wire admin client, i18n, password reset flows, 401 handling, and dockerfile ([d82a032](https://github.com/HadiHz88/stack88/commit/d82a0320377346e714bacaac34b5360dfc3de92b))

### Bug Fixes

* **api:** harden security, storage uploads, auth i18n, redis storage, and migrate ([c5bcdd0](https://github.com/HadiHz88/stack88/commit/c5bcdd03b952fd504059b139efe0e0d3c5cba3b5))
* **scripts:** rename bare monostack and format after init ([e43a399](https://github.com/HadiHz88/stack88/commit/e43a3998f3a3928b6f0ae0895b8377ce35241b62))
