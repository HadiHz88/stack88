---
title: 'Internationalization'
description: 'One set of dictionaries for error codes, messages and emails, read by the API, the web app and the mobile app in three languages.'
section: 'Fundamentals'
order: 3
lesson: i18n
---

Every app ships in English, French and Arabic, or in the ones you chose when you
[created the project](/docs/create-project/#languages); this page shows all three. The words live in
one package, `packages/i18n`, and the API, the web app and the mobile app all read them from there. A
message is written once per language, whether it ends up in an API error, an email, a toast or a
mobile screen.

## The dictionaries

There is one folder per language and one JSON file per namespace:

```tree
packages/i18n/
  locales/
    en/
      common.json  shared labels, and errors an app shows on its own
      auth.json    sign-in, sign-up, and sign-in errors
      users.json   profile and user management
      emails.json  the emails the API sends
      errors.json  one message per API error code and validation issue
    fr/            the same files
    ar/            the same files
  src/
    locale.constants.ts  the supported languages, and which run right to left
```

Projects created with `--example` also have `posts.json`. Each app loads only the namespaces it
uses:

| Namespace | API           | Web | Mobile |
| --------- | ------------- | --- | ------ |
| `common`  | app name only | yes | yes    |
| `auth`    |               | yes | yes    |
| `users`   |               | yes |        |
| `emails`  | yes           |     |        |
| `errors`  | yes           |     |        |

The API reads the files through `@nestjs/i18n`, and the web and mobile apps through i18next. All
three use the same single-brace placeholders, `{name}`.

No client loads `errors`, yet both clients show its messages: the API picks the sentence and sends
it with the error. The next section follows one from end to end.

## Follow one error code

An admin tries to ban their own account. The web app offers no such button, but the API checks too,
and its refusal has to make sense in the admin's language. The code for it is `CANNOT_MODIFY_SELF`.

### 1. The code

Error codes are a shared constant, so the API and its clients name them the same way:

```ts title="packages/schemas/src/error.constants.ts"
export const ERROR_CODES = {
  // …
  CANNOT_MODIFY_SELF: 'CANNOT_MODIFY_SELF',
} as const;
```

### 2. The message

Each language has a sentence for it in `errors.json`, under `codes`, keyed by the code itself:

| File             | Message under `CANNOT_MODIFY_SELF`                                                  |
| ---------------- | ----------------------------------------------------------------------------------- |
| `en/errors.json` | You cannot ban your own account or remove your own admin role.                      |
| `fr/errors.json` | Vous ne pouvez pas bannir votre propre compte ni retirer votre propre rôle d'admin. |
| `ar/errors.json` | لا يمكنك حظر حسابك أو إزالة صلاحية المشرف عن نفسك.                                  |

### 3. The throw

The service throws the code and no text:

```ts title="apps/api/src/api/users/admin/users-admin.service.ts"
throw new BadRequestException(undefined, {
  errorCode: ERROR_CODES.CANNOT_MODIFY_SELF,
});
```

### 4. The answer

The web and mobile clients send the language on screen in `Accept-Language` with every call.
`HttpExceptionFilter` catches the exception, looks up `errors.codes.CANNOT_MODIFY_SELF` in that
language and answers:

```json title="Accept-Language: ar"
{
  "statusCode": 400,
  "error": "Bad Request",
  "errorCode": "CANNOT_MODIFY_SELF",
  "message": "لا يمكنك حظر حسابك أو إزالة صلاحية المشرف عن نفسك."
}
```

With `Accept-Language: fr` only `message` changes. A language the project does not have gets
English.

### 5. The screen

The client throws an `ApiError` that carries the envelope, and the app shows its message:

```ts title="apps/web/src/features/users/hooks/useAdminUserMutations.ts"
onError: (error) =>
  toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
```

`apiErrorMessage` returns the API's message when the API sent one. Otherwise, as when the network
is down, it returns the fallback, which the app takes from its own `common` namespace. The mobile
profile screen follows the same rule.

When the code matters, compare `errorCode`, never the text:

```ts
if (error instanceof ApiError && error.errorCode === ERROR_CODES.CANNOT_MODIFY_SELF) {
  // …
}
```

## Where each message comes from

| What went wrong                 | Who picks the words | Dictionary                   |
| ------------------------------- | ------------------- | ---------------------------- |
| The API refused the request     | the API             | `errors`, under `codes`      |
| A field failed the API's checks | the API             | `errors`, under `validation` |
| Sign-in or sign-up failed       | the app             | `auth`, under `errors`       |
| The API could not be reached    | the app             | `common`, under `errors`     |

**Validation** needs no copy per field. Each Zod issue has a message by its kind, such as
`invalid_format.email` or `too_small.string`, and the API returns one per field in
`ctx.validationErrors`. An empty name sent in Arabic comes back as:

```json
{ "field": "name", "message": "استخدم حرفًا واحدًا على الأقل." }
```

**Sign-in errors** come from better-auth, which answers with its own codes in English. The web and
mobile apps each map those codes to `auth` copy in their own `AUTH_ERROR_KEYS`.

**Emails** use the language of the request that caused them. The API renders the text from `emails`
before it queues the message.

## Add a message

Add the key to the same file in every language:

```json title="packages/i18n/locales/en/users.json"
{
  "admin": {
    "lastSeen": "Last seen {date}"
  }
}
```

Then read it by its path:

```tsx
const { t } = useTranslation('users');

t('admin.lastSeen', { date });
```

Keys are typed from the English file, so a typo fails the typecheck. A test compares the languages
and fails when one of them lacks a key or a whole file:

```sh
pnpm --filter @my-app/i18n test
```

A new namespace is a new file in each language folder, registered in every app that reads it. The
tutorial does this for a feature in [Translations](/docs/tutorial/translations/).

### Copy with a count

A counted string carries the plural forms its language needs: two in English and French, six in
Arabic.

```json title="packages/i18n/locales/ar/common.json"
{
  "items_zero": "لا عناصر",
  "items_one": "عنصر واحد",
  "items_two": "عنصران",
  "items_few": "{count} عناصر",
  "items_many": "{count} عنصرًا",
  "items_other": "{count} عنصر"
}
```

You call `t('items', { count })` and the right form is picked for you. The same test checks every
counted key against the language's own plural rules, so a missing Arabic form fails it.

## Add an error code

1. Add the code to `ERROR_CODES` in `packages/schemas/src/error.constants.ts`:

   ```ts
   EXPORT_NOT_READY: 'EXPORT_NOT_READY',
   ```

2. Add its message under `codes` in each `errors.json`:

   | File             | Message                                                    |
   | ---------------- | ---------------------------------------------------------- |
   | `en/errors.json` | The export is not ready yet. Try again in a moment.        |
   | `fr/errors.json` | L'export n'est pas encore prêt. Réessayez dans un instant. |
   | `ar/errors.json` | ملف التصدير غير جاهز بعد. حاول مرة أخرى بعد قليل.          |

3. Throw it from a service:

   ```ts
   throw new ConflictException(undefined, {
     errorCode: ERROR_CODES.EXPORT_NOT_READY,
   });
   ```

The web and mobile apps need no change: they already show whatever message the API sends. If you
forget the English message, the API's typecheck fails. If you forget the French or the Arabic one,
the catalog test fails.

## Add a language

German, for example:

1. Copy `packages/i18n/locales/en` to `packages/i18n/locales/de` and translate the files.
2. Add `'de'` to `SUPPORTED_LOCALES` in `packages/i18n/src/locale.constants.ts`. `RTL_LOCALES`
   beside it already names the usual right-to-left languages.
3. Import the new files in each app that reads them:
   - `APP_CATALOGS` in `apps/api/src/core/i18n/i18n.constants.ts`
   - `I18N_RESOURCES` in `apps/web/src/lib/i18n/i18n.constants.ts`
   - `I18N_RESOURCES` in `apps/mobile/src/lib/i18n/i18n.constants.ts`
4. Run `pnpm check`.

The language menus, the API's `Accept-Language` matching and the emails all read
`SUPPORTED_LOCALES`, so they pick the language up on their own. A project with one language hides the
menus; they appear with the second.

If you forget an app in step 3, its typecheck fails, in `pnpm check` and in CI. The error points at
the file from the list and names the language: `Property 'de' is missing`.

## How the language is chosen

The web app uses the language the reader picked last, then the browser's, then English. The mobile
app starts in English and changes with its language switcher. Regional tags match their language, so
`ar-LB` gets Arabic.

## Right to left

The web app writes the language's direction to `<html dir>`, and every layout uses logical CSS:
`ps-4` rather than `pl-4`, `ms-auto` rather than `ml-auto`, `text-start` rather than `text-left`.
Arabic then mirrors without a second stylesheet. Arrows that mean back or next flip with
`rtl:-scale-x-100`. Emails set their direction the same way.

The mobile app shows Arabic copy but does not mirror its screens yet, because React Native only
changes direction after a restart.

## The showcase

The Astro site does not read `packages/i18n`. It compiles its own catalogs with Paraglide JS, so its
pages ship no translation runtime, and a new language is added there separately. Its routes are
translated as well: `/fr/articles/…` and `/ar/مقالات/…` are the French and Arabic paths of
`/posts/…`. The
[showcase README](https://github.com/HadiHz88/stack88/blob/master/apps/showcase/README.md) covers
both.
