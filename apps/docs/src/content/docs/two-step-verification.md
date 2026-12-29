---
title: 'Two-step verification'
description: 'A second code from an authenticator app, backup codes, and how to help someone who lost their phone.'
section: 'Authentication'
order: 4
---

With two-step verification, a stolen password is not enough. After the first step the person enters
a code from an authenticator app on their phone.

## Turning it on

Each person decides for themselves in **Settings › Security**:

1. They confirm their password.
2. They scan a QR code with an authenticator app and enter the code it shows.
3. They save ten backup codes.

It needs `password` in `AUTH_METHODS`, and the API refuses to start without it. Someone who joined
with Google, Apple or GitHub chooses a password first, from the same page. Nothing makes it
compulsory. If your product needs that for admins, add the check where the admin routes are.

## When it asks

| Signing in with       | Second code                               |
| --------------------- | ----------------------------------------- |
| a password            | yes                                       |
| an email code         | yes                                       |
| a magic link          | yes                                       |
| Google, Apple, GitHub | yes                                       |
| a passkey             | no, the passkey already proves the device |

They can trust a browser for 30 days. Ten wrong codes in a row lock the second step for 15 minutes.

**The code never comes by email.** Whoever holds the inbox could reset the password and then receive
the second code too, and would pass both steps alone.

## Someone lost their phone

A backup code replaces the app, and each works once. In the settings they can create a new set, which
cancels the old one.

Someone with neither the phone nor a backup code cannot get in alone. Make sure of who they are by
some other route than the email they write from, since this is the request an attacker would send.
Then turn it off for them in the database:

```sql
delete from two_factors where user_id = (select id from users where email = 'ada@example.com');
update users set two_factor_enabled = false where email = 'ada@example.com';
```

They sign in with the first step and can set it up again.

## Turning the method off

Taking `two-factor` out of `AUTH_METHODS` stops new people from setting it up. Those who already
have it are still asked, until they turn it off. Otherwise a change of settings would remove their
protection without telling them.

## Add another way to sign in

better-auth asks for the second code after a password. The template extends that to sign-ins by email
and to Google, Apple and GitHub, from the lists `AUTH_INBOX_SIGN_IN_PATHS` and `AUTH_SOCIAL_SIGN_IN_PATHS` in
`better-auth.constants.ts`. If you add a route that signs people in, add its path to one of them, or it
skips the second step.

The name shown in the authenticator app is `AUTH_APP_NAME`. Set it before people enrol, since theirs
keep the old one.
