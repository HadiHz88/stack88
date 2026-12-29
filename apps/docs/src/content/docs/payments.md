---
title: 'Payments'
description: 'Sell a subscription with Stripe through better-auth, and what changes for app stores and other gateways.'
section: 'Adding to your app'
order: 2
---

A new project has no payment code, because the right provider depends on what you sell and where. This
page adds a paid plan with Stripe, using
[better-auth's Stripe plugin](https://better-auth.com/docs/plugins/stripe), then explains what to do
about app stores and other gateways.

## Your app decides what a plan opens

A provider knows who paid. Your app decides what that person can do. Keep the two apart:

- **The provider** takes the money and reports each change to a webhook.
- **A table in your database** holds the latest state it reported.
- **One service**, `BillingService`, answers "does this owner have this plan?". Every feature asks
  it, and none of them asks Stripe.

Adding a second way to pay then changes that one service. Never open a feature because the browser
came back from the payment page: anyone can type that address.

## Add a plan with Stripe

You need a Stripe account in test mode, with a product and a recurring price.

### 1. Install the plugin

```sh
pnpm --filter @my-app/api add @better-auth/stripe stripe
pnpm --filter @my-app/web add @better-auth/stripe
```

Keep `@better-auth/stripe` on the same version as `better-auth`.

### 2. Name the plan and the errors

The API and the web app both use the plan's name, so it goes in the shared package:

```ts title="packages/schemas/src/billing.constants.ts"
export const PAID_PLANS = ['pro'] as const;
```

```ts title="packages/schemas/src/billing.types.ts"
import type { PAID_PLANS } from './billing.constants.js';

export type PaidPlan = (typeof PAID_PLANS)[number];
```

Export both from `index.ts`. Add `PLAN_REQUIRED` and `SUBSCRIPTION_ACTIVE` to `error.constants.ts`,
and their messages to `errors.json` in every locale. Then run `pnpm build`, since the apps read the
built package.

### 3. Add the keys

```sh title="apps/api/.env"
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
```

Declare the three as `required` in `config/env.schema.ts`, and add them to `.env.example`. Give them
placeholder values in `vitest.config.ts`, `env.schema.spec.ts` and `compose.browser.yaml`, which
start the API without your `.env`. Then pass them on:

```ts title="apps/api/src/config/configs/better-auth.config.ts"
stripe: {
  secretKey: env.STRIPE_SECRET_KEY,
  webhookSecret: env.STRIPE_WEBHOOK_SECRET,
  proPriceId: env.STRIPE_PRO_PRICE_ID,
},
```

Add the same `stripe` object to `BetterAuthFactoryOptions` in `better-auth.types.ts`, hand it over
in `core/auth/auth.module.ts` with `stripe: config.stripe`, and give `better-auth.generator.ts`
placeholder values.

### 4. Turn the plugin on

```ts title="apps/api/src/lib/better-auth/better-auth-stripe.options.ts"
import { stripe } from '@better-auth/stripe';
import type { PaidPlan } from '@my-app/schemas';
import type { BetterAuthPlugin } from 'better-auth';
import Stripe from 'stripe';

import type { BetterAuthFactoryOptions } from './better-auth.types.js';

export function buildStripePlugin({ stripe: options }: BetterAuthFactoryOptions): BetterAuthPlugin {
  return stripe({
    stripeClient: new Stripe(options.secretKey),
    stripeWebhookSecret: options.webhookSecret,
    subscription: {
      enabled: true,
      plans: [{ name: 'pro' satisfies PaidPlan, priceId: options.proPriceId }],
    },
  });
}
```

Add `buildStripePlugin(options)` to `plugins` in `better-auth.options.ts`. Keep the return type:
without it, TypeScript cannot name Stripe's types and the build fails.

The plugin adds its routes under `/api/auth/subscription/`, and the webhook at
`/api/auth/stripe/webhook`. It checks Stripe's signature on every event.

### 5. Add its table

The plugin stores a customer id on the user and one row per subscription. Add
`stripeCustomerId: text('stripe_customer_id')` to `schema/users.ts`, then the table:

```ts title="apps/api/src/database/schema/subscriptions.ts"
import { boolean, index, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuidPrimaryKey(),
    plan: text('plan').notNull(),
    referenceId: text('reference_id').notNull(),
    stripeCustomerId: text('stripe_customer_id'),
    stripeSubscriptionId: text('stripe_subscription_id'),
    status: text('status').default('incomplete').notNull(),
    periodStart: timestamp('period_start', { withTimezone: true }),
    periodEnd: timestamp('period_end', { withTimezone: true }),
    trialStart: timestamp('trial_start', { withTimezone: true }),
    trialEnd: timestamp('trial_end', { withTimezone: true }),
    cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
    cancelAt: timestamp('cancel_at', { withTimezone: true }),
    canceledAt: timestamp('canceled_at', { withTimezone: true }),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    seats: integer('seats'),
    billingInterval: text('billing_interval'),
    stripeScheduleId: text('stripe_schedule_id'),
    ...timestamps(),
  },
  (table) => [
    index('subscriptions_reference_id_idx').on(table.referenceId),
    index('subscriptions_stripe_subscription_id_idx').on(table.stripeSubscriptionId),
  ],
);
```

`referenceId` is the owner of the subscription: a user's id here, or an organization's id
[further down](#a-subscription-for-an-organization). Export the table from `schema/index.ts`, then
write the migration and apply it:

```sh
pnpm --filter @my-app/api db:generate --name add_subscriptions
pnpm --filter @my-app/api db:migrate
```

After a plugin upgrade, `pnpm --filter @my-app/api auth:generate` writes the columns it now expects
to `schema/.auth.generated.ts`, for you to compare.

### 6. Answer the one question

```ts title="apps/api/src/core/billing/billing.constants.ts"
// Add 'past_due' to keep access while Stripe retries a failed card.
export const LIVE_STATUSES = ['active', 'trialing'] as const;
```

```ts title="apps/api/src/core/billing/billing.service.ts"
@Injectable()
export class BillingService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async hasPlan(ownerId: string, plan: PaidPlan): Promise<boolean> {
    return (await this.liveSubscriptions(ownerId)).some((live) => live.plan === plan);
  }

  async willRenew(ownerId: string): Promise<boolean> {
    return (await this.liveSubscriptions(ownerId)).some(
      (live) => live.cancelAtPeriodEnd !== true && live.cancelAt === null,
    );
  }

  private liveSubscriptions(ownerId: string) {
    return this.db
      .select()
      .from(subscriptions)
      .where(
        and(eq(subscriptions.referenceId, ownerId), inArray(subscriptions.status, LIVE_STATUSES)),
      );
  }
}
```

Provide and export it from a `BillingModule` in the same folder. It lives in `core/` because one
domain cannot import another, and any of them may sell something.

### 7. Protect a route

A decorator names the plan, and a guard checks it:

```ts title="apps/api/src/core/billing/billing.decorators.ts"
import type { PaidPlan } from '@my-app/schemas';
import { Reflector } from '@nestjs/core';

export const RequiresPlan = Reflector.createDecorator<PaidPlan>();
```

```ts title="apps/api/src/core/billing/plan.guard.ts"
@Injectable()
export class PlanGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly billing: BillingService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const plan = this.reflector.getAllAndOverride(RequiresPlan, [
      context.getHandler(),
      context.getClass(),
    ]);
    const { session } = context.switchToHttp().getRequest<{ session: AuthSession }>();

    if (!(await this.billing.hasPlan(session.user.id, plan))) {
      throw new ForbiddenException(undefined, { errorCode: ERROR_CODES.PLAN_REQUIRED });
    }

    return true;
  }
}
```

Import `BillingModule` in the domain's module, and put both on the routes that need the plan:

```ts
@UseGuards(PlanGuard)
@RequiresPlan('pro')
```

The guard needs a signed-in user, so do not combine it with `@AllowAnonymous()`.

### 8. Do not delete an account that is still paying

Deleting the account does not stop Stripe from charging the card. Refuse at the top of `delete` in
the users service, after importing `BillingModule` in `users.module.ts`:

```ts title="apps/api/src/api/users/users.service.ts"
if (await this.billing.willRenew(userId)) {
  throw new ConflictException(undefined, { errorCode: ERROR_CODES.SUBSCRIPTION_ACTIVE });
}
```

Someone who has cancelled can delete their account at once, without waiting for the paid period to
end.

`pnpm typecheck` and `pnpm test` now point at the few specs that build a user, call `createAuth` or
create `UsersService`. Give them the new column, options and provider.

### 9. Sell it in the web app

Add `stripeClient({ subscription: true })` from `@better-auth/stripe/client` to the plugins in
`features/auth/api/auth-client.ts`. Stripe hosts the payment page and the page for changing a card,
reading invoices or cancelling, so you only send people there:

```ts title="apps/web/src/features/auth/api/billing.api.ts"
import type { PaidPlan } from '@my-app/schemas';

import { authClient } from './auth-client';

export async function startCheckout(plan: PaidPlan): Promise<void> {
  const billingUrl = `${window.location.origin}/billing`;
  const { error } = await authClient.subscription.upgrade({
    plan,
    successUrl: billingUrl,
    cancelUrl: billingUrl,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function openBillingPortal(): Promise<void> {
  const { error } = await authClient.subscription.billingPortal({
    returnUrl: `${window.location.origin}/billing`,
  });

  if (error) {
    throw new Error(error.message);
  }
}
```

Pass full addresses: a path alone would lead to the API. Both calls leave the page when they
succeed. `authClient.subscription.list()` returns the live subscriptions, for a page that shows the
current plan.

### 10. Try it, then go live

The [Stripe CLI](https://docs.stripe.com/stripe-cli) forwards events to your machine, and prints the
`whsec_` secret for your `.env`:

```sh
stripe listen --forward-to localhost:3000/api/auth/stripe/webhook
```

In production, add `https://<your API>/api/auth/stripe/webhook` as a webhook endpoint in Stripe with
these events: `checkout.session.completed`, `customer.subscription.created`,
`customer.subscription.updated` and `customer.subscription.deleted`. Configure the customer portal
there too.

## What to know about the plugin

- **An event can be lost.** If handling one fails, because the database is down for example, the
  plugin logs the error and still answers 200, so Stripe does not send it again. Watch the log for
  `Stripe webhook failed`, and resend the event from Stripe. Once you have paying customers, add a
  [scheduled job](/docs/scheduled-jobs/) that compares your table with Stripe each night.
- **A changed email stays in your app.** The users module writes the address itself, so the plugin
  does not see it. Update the Stripe customer yourself if receipts should follow.
- **It covers subscriptions only.** For a one-time payment, create the Checkout session with the
  Stripe SDK and handle its event in the plugin's `onEvent`.

## A subscription for an organization

When a team pays, the organization owns the subscription, and every member gets what it opens. With
[better-auth's organization plugin](/docs/teams/) in place, `referenceId` becomes the organization's id. Two options
change in `better-auth-stripe.options.ts`:

```ts title="apps/api/src/lib/better-auth/better-auth-stripe.options.ts"
return stripe({
  stripeClient: new Stripe(options.secretKey),
  stripeWebhookSecret: options.webhookSecret,
  organization: { enabled: true },
  subscription: {
    enabled: true,
    plans: [{ name: 'pro' satisfies PaidPlan, priceId: options.proPriceId }],
    authorizeReference: async ({ user, referenceId }) =>
      (await db.$count(
        members,
        and(
          eq(members.organizationId, referenceId),
          eq(members.userId, user.id),
          inArray(members.role, ['owner', 'admin']),
        ),
      )) > 0,
  },
});
```

`db` comes from the same `BetterAuthFactoryOptions`. `authorizeReference` decides who may subscribe,
cancel or open the billing page. Without it, the plugin refuses every request about an organization.

Then:

- Add a `stripeCustomerId` column to the organizations table.
- Pass `customerType: 'organization'` and `referenceId: organization.id` to `upgrade` and
  `billingPortal`.
- Call `hasPlan` with the organization's id, after checking that the person is a member of it.

The plugin will not delete an organization with a live subscription. It does not limit how many
members a plan allows: that check is yours.

## Selling inside a mobile app

Apple and Google have their own rules for digital features sold in an app. In most countries the
purchase has to go through their stores, and they keep a share, usually 15% to 30%. An app can let
people use a plan they bought on the web, but Apple then expects the same plan to be for sale in the
app. Read [Apple's rule 3.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase)
and [Google's payments policy](https://support.google.com/googleplay/android-developer/answer/9858738)
before you choose, since both change often.

[RevenueCat](https://www.revenuecat.com/docs) puts both stores behind one SDK and one webhook. The
plan stays the same, only the source is new:

1. Sign the person in to RevenueCat with your user's id, so its events name someone you know.
2. Receive its webhook on a route of your own, with `@AllowAnonymous()` and a check of the
   authorization header you set in RevenueCat.
3. Treat the event as a hint: fetch the subscriber from RevenueCat's API and save that state in a
   table of its own. A repeated or late event then does no harm.
4. Make `hasPlan` read that table as well.

A store subscription can only be cancelled in the store, so tell people that before they delete their
account.

## A gateway without a better-auth plugin

Other providers follow the same steps as RevenueCat: a route for the webhook, a table, and one more
source in `hasPlan`. Before you choose one, ask three questions:

- **Does it charge again by itself?** Some gateways only take single payments, or keep a card and
  leave the monthly charge to you. You then need a scheduled job that charges, retries a refused card
  and ends access. Areeba's card gateway works this way. We found no recurring charge in what Whish
  Money publishes, so there you would send a payment link each month.
- **Is its webhook signed?** If not, use it only as a signal, and ask the gateway's API for the real
  status.
- **Does it pay out in your country?** Stripe does not everywhere. Check
  [its list](https://stripe.com/global) before you write any code.

better-auth has plugins for a few other providers, such as Polar. Look there first.

## What was tried

The API code on this page ran in this project's test suite in December 2026, with better-auth 1.7 and
Stripe's SDK 23. Stripe's answers were stand-ins and the webhook events were signed locally. The tests
covered paying, a failed card, cancelling, a false signature, a stranger acting on someone else's
subscription, deleting an account and an organization's subscription. The web code was only
type-checked.

Nothing here ran against a real Stripe account, and the parts on RevenueCat and other gateways come
from their documentation. Make one full purchase in test mode before you go live.
