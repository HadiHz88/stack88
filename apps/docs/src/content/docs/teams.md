---
title: 'Teams'
description: 'Give your app teams with members, roles and invitations, and keep each team away from the data of the others.'
section: 'Adding to your app'
order: 1
---

Stack88 has no teams, because many apps never need them. When yours does, Better Auth's
[organization plugin](https://better-auth.com/docs/plugins/organization) brings the members, roles
and invitations. This page adds it, and gives you a decorator that opens a controller to the members
of a team only.

## The organization is the tenant

A tenant is a customer whose data nobody else may see. Here that is the **organization**, which your
screens can call a team or a workspace. All tenants share one database, and every row that belongs to
one carries its `organization_id`.

Two rules keep them apart:

1. **The guard** checks, on every request, that the person is a member of the organization in the
   address.
2. **Every query** filters on that organization, also when it already has the id of a row.

Better Auth has something called teams too: groups inside one organization, such as Sales. They are
not tenants, they are off by default, and this page does not use them.

## 1. Add the tables

The plugin needs three tables and a column on `sessions`:

```ts title="apps/api/src/database/schema/organizations.ts"
import { index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const organizations = pgTable('organizations', {
  id: uuidPrimaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  logo: text('logo'),
  metadata: text('metadata'),
  ...timestamps(),
});

export const members = pgTable(
  'members',
  {
    id: uuidPrimaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role').default('member').notNull(),
    ...timestamps(),
  },
  (table) => [
    uniqueIndex('members_organization_id_user_id_idx').on(table.organizationId, table.userId),
    index('members_user_id_idx').on(table.userId),
  ],
);

export const invitations = pgTable(
  'invitations',
  {
    id: uuidPrimaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: text('role'),
    status: text('status').default('pending').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    inviterId: uuid('inviter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    ...timestamps(),
  },
  (table) => [
    index('invitations_organization_id_idx').on(table.organizationId),
    index('invitations_email_idx').on(table.email),
  ],
);
```

Export the three from `schema/index.ts`, and add the column in `schema/auth.ts`, next to
`impersonatedBy`:

```ts title="apps/api/src/database/schema/auth.ts"
activeOrganizationId: text('active_organization_id'),
```

The plugin writes that column, but nothing here reads it. The address says which team a page is about,
so two tabs can show two teams.

## 2. Turn on the plugin

```ts title="apps/api/src/lib/better-auth/better-auth-organization.options.ts"
import { organization } from 'better-auth/plugins';

import {
  AUTH_INVITATION_EXPIRES_IN_MINUTES,
  AUTH_INVITATION_EXPIRES_IN_SECONDS,
} from './better-auth.constants.js';
import type { BetterAuthFactoryOptions } from './better-auth.types.js';
import { requestLocale } from './better-auth.utils.js';

export function buildOrganizationPlugin({
  mail,
  trustedOrigins,
  emailVerification,
}: BetterAuthFactoryOptions) {
  const webOrigin = trustedOrigins.find((origin) => origin.startsWith('http'));

  return organization({
    invitationExpiresIn: AUTH_INVITATION_EXPIRES_IN_SECONDS,
    cancelPendingInvitationsOnReInvite: true,
    // Members can list invitations, so knowing an id must not be enough to accept one.
    requireEmailVerificationOnInvitation: emailVerification !== 'off',
    sendInvitationEmail: async ({ id, email, inviter, organization: { name } }, request) => {
      await mail?.sendInvitation({
        to: email,
        inviter: inviter.user.name,
        organization: name,
        url: new URL(`/invitations/${id}`, webOrigin).href,
        expiresInMinutes: AUTH_INVITATION_EXPIRES_IN_MINUTES,
        locale: requestLocale(request),
      });
    },
  });
}
```

The link in the email opens the first web address in `TRUSTED_ORIGINS`. Only someone who has confirmed
the invited address can accept, unless you set `AUTH_EMAIL_VERIFICATION=off`. An invitation lasts a
week:

```ts title="apps/api/src/lib/better-auth/better-auth.constants.ts"
export const AUTH_INVITATION_EXPIRES_IN_MINUTES = 7 * 24 * 60;
export const AUTH_INVITATION_EXPIRES_IN_SECONDS = AUTH_INVITATION_EXPIRES_IN_MINUTES * 60;
```

Add `buildOrganizationPlugin(options)` to `plugins` in `better-auth.options.ts`, then create the
migration:

```sh
pnpm --filter @my-app/api db:generate --name add_organizations
```

### The invitation email

It uses the template that password resets use. Add `invitation` to `emails.json`, in every locale:

```json title="packages/i18n/locales/en/emails.json"
"invitation": {
  "subject": "{inviter} invited you to {organization}",
  "body": "{inviter} invited you to join {organization} on {appName}.",
  "action": "See the invitation",
  "notice": "If you do not know this person, you can ignore this email."
}
```

Then add the type and the method:

```ts title="apps/api/src/core/mail/mail.types.ts"
export type InvitationMailInput = {
  to: string;
  inviter: string;
  organization: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};
```

```ts title="apps/api/src/core/mail/mail.service.ts"
async sendInvitation(input: InvitationMailInput): Promise<void> {
  const locale = this.resolveLocale(input.locale);
  const layout = this.layout(locale);
  const args = {
    appName: layout.appName,
    inviter: input.inviter,
    organization: input.organization,
  };

  await this.send(
    input,
    locale,
    this.i18n.t('emails.invitation.subject', { locale, args }),
    createElement(LinkEmail, {
      locale,
      url: input.url,
      layout,
      text: {
        greeting: this.i18n.t('emails.layout.greeting', { locale }),
        body: this.i18n.t('emails.invitation.body', { locale, args }),
        action: this.i18n.t('emails.invitation.action', { locale }),
        linkFallback: this.i18n.t('emails.layout.linkFallback', { locale }),
        notice: this.i18n.t('emails.invitation.notice', { locale }),
      },
    }),
  );
}
```

`better-auth.types.ts` describes the emails the auth library may send. Repeat `InvitationMailInput`
there and add the method to `AuthMailSender`:

```ts title="apps/api/src/lib/better-auth/better-auth.types.ts"
sendInvitation(input: InvitationMailInput): Promise<void>;
```

Two specs beside it build that object by hand. `pnpm typecheck` names them, and each needs a
`sendInvitation` too.

## 3. Add the guard

The guard finds the organization in the address and looks the person up in it. The API and the web app
share the rule for that id, so it goes in a package:

```ts title="packages/schemas/src/organization.schema.ts"
import { z } from 'zod';

export const organizationParamsSchema = z.object({ organizationId: z.uuid() });
```

Export it from `packages/schemas/src/index.ts`. The rest belongs to `core/auth`:

```ts title="apps/api/src/core/auth/organization.types.ts"
import type { AuthSession } from './auth.types.js';

export type OrganizationMembership = {
  organizationId: string;
  roles: string[];
};

export type OrganizationRequest = {
  params: { organizationId?: string };
  session: AuthSession;
  organization?: OrganizationMembership;
};
```

```ts title="apps/api/src/core/auth/organization.guard.ts"
import { organizationParamsSchema } from '@my-app/schemas';
import {
  Injectable,
  NotFoundException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';

import type { DrizzleDb } from '../../database/database.types.js';
import { members } from '../../database/schema/organizations.js';
import type { OrganizationRequest } from './organization.types.js';

@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<OrganizationRequest>();
    const params = organizationParamsSchema.safeParse(request.params);

    if (!params.success) {
      throw new NotFoundException();
    }

    const { organizationId } = params.data;
    const [member] = await this.db
      .select({ role: members.role })
      .from(members)
      .where(
        and(
          eq(members.organizationId, organizationId),
          eq(members.userId, request.session.user.id),
        ),
      );

    // The same answer as for an organization that does not exist, so nobody can probe for one.
    if (member === undefined) {
      throw new NotFoundException();
    }

    request.organization = { organizationId, roles: member.role.split(',') };

    return true;
  }
}
```

```ts title="apps/api/src/core/auth/organization.decorators.ts"
import {
  applyDecorators,
  createParamDecorator,
  UseGuards,
  type ExecutionContext,
} from '@nestjs/common';
import { ApiNotFoundResponse, ApiParam } from '@nestjs/swagger';

import { OrganizationGuard } from './organization.guard.js';
import type { OrganizationMembership, OrganizationRequest } from './organization.types.js';

export const OrganizationScope = () =>
  applyDecorators(
    UseGuards(OrganizationGuard),
    ApiParam({ name: 'organizationId', format: 'uuid' }),
    ApiNotFoundResponse({ description: 'No such organization, or you are not a member of it.' }),
  );

export const CurrentOrganization = createParamDecorator(
  (_data: unknown, context: ExecutionContext): OrganizationMembership => {
    const { organization } = context.switchToHttp().getRequest<OrganizationRequest>();

    if (organization === undefined) {
      throw new Error('@CurrentOrganization() needs @OrganizationScope() on the controller.');
    }

    return organization;
  },
);
```

## 4. Use it on a feature

Take projects as the example, started with the [generator](/docs/generators/):

```sh
pnpm kit generate api-domain projects --table
```

**The table** says which organization a row belongs to. Deleting the organization deletes its rows:

```ts title="apps/api/src/database/schema/projects.ts"
import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { organizations } from './organizations.js';

export const projects = pgTable(
  'projects',
  {
    id: uuidPrimaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    ...timestamps(),
  },
  (table) => [index('projects_organization_id_idx').on(table.organizationId)],
);
```

**The contract** has the organization in its path. The route for one project adds `/:id`, and its
`params` are `organizationParamsSchema.extend({ id: z.uuid() })`, kept in `packages/schemas`:

```ts title="packages/contracts/src/projects.contract.ts"
list: defineEndpoint({
  method: 'GET',
  path: '/v1/organizations/:organizationId/projects',
  params: organizationParamsSchema,
  query: projectListQuerySchema,
  response: projectPageSchema,
}),
```

**The controller** takes `@OrganizationScope()`, and each handler reads the organization the guard
approved:

```ts title="apps/api/src/api/projects/projects.controller.ts"
@Controller()
@OrganizationScope()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Endpoint(projectsContract.list, {
    summary: 'List projects',
    response: 'One page of projects.',
  })
  list(
    @CurrentOrganization() { organizationId }: OrganizationMembership,
    @Query({ schema: projectsContract.list.query }) query: ProjectListQuery,
  ) {
    return this.projectsService.list(organizationId, query);
  }
```

**The service** takes the organization first and filters on it in every query. `list` adds it to its
`where`:

```ts title="apps/api/src/api/projects/projects.service.ts"
const where = and(
  eq(projects.organizationId, organizationId),
  containsFilter(projects.name, query.q),
);
```

A row read by its id is filtered too. Without it, a member of one team could read another team's
project by putting its id in the address:

```ts title="apps/api/src/api/projects/projects.service.ts"
async get(organizationId: string, id: string): Promise<Project> {
  const [row] = await this.db
    .select()
    .from(projects)
    .where(and(eq(projects.organizationId, organizationId), eq(projects.id, id)));

  if (row === undefined) {
    throw new NotFoundException();
  }

  return toProject(row);
}
```

Updates and deletes need the same `and(...)`. Create the migration for the table with `db:generate`.

### Limit a route to a role

People are an `owner`, an `admin` or a `member`. The plugin checks this for its own routes, such as
inviting someone. For yours, read `roles` from the same decorator:

```ts
if (!organization.roles.includes('owner')) {
  throw new ForbiddenException();
}
```

This is separate from the `admin` in [Users and roles](/docs/users-and-roles/), who runs the whole app
and is not a member of every team.

## 5. Test that others are refused

Write this test for every feature a team owns. It asks as a stranger, then as a member who puts another
team's project in the address:

```ts title="apps/api/src/api/projects/projects.e2e.spec.ts"
it('shows a member the projects of that organization only', async () => {
  const ada = await join('ada');
  const acme = await found(ada, 'acme');
  const globex = await found(ada, 'globex');

  const list = await get(`/v1/organizations/${acme.organizationId}/projects`, ada);
  expect(list.json()).toMatchObject({ total: 1, items: [{ id: acme.projectId }] });

  const swapped = `/v1/organizations/${acme.organizationId}/projects/${globex.projectId}`;
  expect((await get(swapped, ada)).statusCode).toBe(404);
});

it('refuses everyone else', async () => {
  const { organizationId, projectId } = await found(await join('grace'), 'initech');
  const outsider = await join('mallory');
  const url = `/v1/organizations/${organizationId}/projects`;

  expect((await get(url)).statusCode).toBe(401);
  expect((await get(url, outsider)).statusCode).toBe(404);
  expect((await get(`${url}/${projectId}`, outsider)).statusCode).toBe(404);
  expect((await get('/v1/organizations/not-an-id/projects', outsider)).statusCode).toBe(404);
});
```

The helpers use the plugin's own route to create an organization:

```ts title="apps/api/src/api/projects/projects.e2e.spec.ts"
const get = (url: string, cookie = '') =>
  api.adapter.inject({ method: 'GET', url, headers: { ...WEB_JSON_HEADERS, cookie } });

const post = (url: string, cookie: string, body: unknown) =>
  api.adapter.inject({
    method: 'POST',
    url,
    headers: { ...WEB_JSON_HEADERS, cookie },
    payload: JSON.stringify(body),
  });

const join = (name: string) =>
  signUp(api.adapter, { name, email: `${name}@example.com`, password: PASSWORD });

const found = async (cookie: string, slug: string) => {
  const created = await post('/api/auth/organization/create', cookie, { name: slug, slug });
  const { id: organizationId } = created.json<{ id: string }>();
  const [project] = await db
    .insert(projects)
    .values({ organizationId, name: `${slug} project` })
    .returning();
  return { organizationId, projectId: project?.id ?? '' };
};
```

`posts.e2e.spec.ts` or `user-account.e2e.spec.ts` shows how such a file starts the app.

## 6. Keep the last owner

Deleting an account removes its memberships, which could leave a team with nobody in charge. Refuse
it, in the transaction of `UsersService.delete`, just before the user is deleted:

```ts title="apps/api/src/api/users/users.service.ts"
const owners = await tx
  .select({ organizationId: members.organizationId, userId: members.userId })
  .from(members)
  .where(
    and(
      sql`'owner' = any(string_to_array(${members.role}, ','))`,
      inArray(
        members.organizationId,
        tx.select({ id: members.organizationId }).from(members).where(eq(members.userId, userId)),
      ),
    ),
  )
  .orderBy(asc(members.id))
  .for('update');
const shared = new Set(
  owners.filter((owner) => owner.userId !== userId).map((owner) => owner.organizationId),
);

if (owners.some((owner) => !shared.has(owner.organizationId))) {
  throw new ConflictException(undefined, { errorCode: ERROR_CODES.LAST_OWNER });
}
```

Add `LAST_OWNER` to `ERROR_CODES` in `packages/schemas`, and its text to `errors.json` in every
locale: "You are the only owner of a team. Make someone else an owner, or delete the team first." The
settings page shows it. The plugin already stops the last owner from leaving a team.

## 7. The web app

Add `organizationClient()` to the plugins in `auth-client.ts`, from `better-auth/client/plugins`. Your
pages can then call the plugin:

| To               | Call                                                                           |
| ---------------- | ------------------------------------------------------------------------------ |
| create a team    | `authClient.organization.create({ name, slug })`                               |
| invite someone   | `authClient.organization.inviteMember({ organizationId, email, role })`        |
| list the members | `authClient.organization.listMembers({ query: { organizationId } })`           |
| change a role    | `authClient.organization.updateMemberRole({ organizationId, memberId, role })` |
| remove a member  | `authClient.organization.removeMember({ organizationId, memberIdOrEmail })`    |
| leave a team     | `authClient.organization.leave({ organizationId })`                            |
| delete a team    | `authClient.organization.delete({ organizationId })`                           |

Always pass `organizationId`. Without it, the plugin uses the team the session has marked as active, which
may not be the one on screen.

These calls stay in `features/auth`, with two query keys, `ORGANIZATIONS` and `INVITATIONS`, in
`AUTH_QUERY_KEYS`:

```ts title="apps/web/src/features/auth/queries/organizations.queries.ts"
import { queryOptions } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

export const organizationsQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.ORGANIZATIONS,
  queryFn: async () => {
    const { data, error } = await authClient.organization.list();
    throwIfAuthError(error);

    return data;
  },
});

// Confirming the address changes the answer, so it is part of the key.
export function invitationQueryOptions(id: string, isEmailVerified: boolean) {
  return queryOptions({
    queryKey: [...AUTH_QUERY_KEYS.INVITATIONS, id, isEmailVerified],
    queryFn: async () => {
      const { data, error } = await authClient.organization.getInvitation({ query: { id } });
      throwIfAuthError(error);

      return data;
    },
    retry: false,
  });
}
```

### A page of a team

Every page under `/teams/<slug>` gets its organization from one route, which answers "not found" to
anyone else:

```tsx title="apps/web/src/routes/_app/teams.$slug.tsx"
import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';

import { organizationsQueryOptions } from '$/features/auth/queries/organizations.queries';

export const Route = createFileRoute('/_app/teams/$slug')({
  beforeLoad: async ({ context, params }) => {
    const organizations = await context.queryClient.query(organizationsQueryOptions);
    const organization = organizations.find(({ slug }) => slug === params.slug);

    if (organization === undefined) {
      // TanStack Router shows its not-found page by throwing this object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }

    return { organization };
  },
  component: Outlet,
});
```

A page below it, such as `teams.$slug.index.tsx`, reads it and passes the id to a feature:

```tsx title="apps/web/src/routes/_app/teams.$slug.index.tsx"
const { organization } = Route.useRouteContext();

return <ProjectsList organizationId={organization.id} />;
```

Put `organizationId` in the query key of everything a team owns, or one team's list shows up in
another.

### The invitation page

Someone without an account can follow the link too. The app sends them to sign in or sign up, then
back here. They join after confirming the address the invitation was sent to.

```ts title="apps/web/src/features/auth/hooks/useInvitation.ts"
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '$/features/auth/api/auth-client';
import { useSession } from '$/features/auth/hooks/useSession';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { invitationQueryOptions } from '$/features/auth/queries/organizations.queries';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useInvitation(invitationId: string) {
  const locale = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { data: invitation, error: loadError } = useQuery(
    invitationQueryOptions(invitationId, user.emailVerified),
  );

  const accept = useMutation({
    mutationFn: async (slug: string) => {
      const { error } = await authClient.organization.acceptInvitation({ invitationId });
      throwIfAuthError(error);

      return slug;
    },
    onSuccess: async (slug) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ORGANIZATIONS });
      await navigate({ to: '/teams/$slug', params: { slug } });
    },
  });

  const error = loadError ?? accept.error;

  return {
    invitation,
    accept: () => {
      if (invitation !== undefined) {
        accept.mutate(invitation.organizationSlug);
      }
    },
    isPending: accept.isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
```

```tsx title="apps/web/src/features/auth/components/InvitationCard.tsx"
import { Button, Callout } from '@my-app/ui';
import { useTranslation } from 'react-i18next';

import { useInvitation } from '$/features/auth/hooks/useInvitation';
import { PageHeader } from '$/shared/components/layout/PageHeader';

type Props = {
  invitationId: string;
};

export function InvitationCard({ invitationId }: Props) {
  const { t } = useTranslation('auth');
  const { invitation, accept, isPending, errorMessage } = useInvitation(invitationId);

  return (
    <div className="max-w-md space-y-6">
      {invitation === undefined ? null : (
        <>
          <PageHeader
            description={t('invitation.body', { inviter: invitation.inviterEmail })}
            title={t('invitation.title', { organization: invitation.organizationName })}
          />
          <Button loading={isPending} onClick={accept}>
            {t('invitation.accept')}
          </Button>
        </>
      )}
      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
    </div>
  );
}
```

```tsx title="apps/web/src/routes/_app/invitations.$invitationId.tsx"
import { createFileRoute } from '@tanstack/react-router';

import { InvitationCard } from '$/features/auth/components/InvitationCard';

export const Route = createFileRoute('/_app/invitations/$invitationId')({
  component: InvitationPage,
});

function InvitationPage() {
  const { invitationId } = Route.useParams();

  return <InvitationCard invitationId={invitationId} />;
}
```

Three refusals deserve your own words. Add them to `AUTH_ERROR_KEYS`, and their texts and the
`invitation` ones to `auth.json`, in every locale:

```ts title="apps/web/src/features/auth/model/auth.constants.ts"
INVITATION_NOT_FOUND: 'errors.invitationNotFound',
YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION: 'errors.invitationNotYours',
EMAIL_VERIFICATION_REQUIRED_FOR_INVITATION: 'errors.invitationUnverified',
```

## What to decide next

- **Someone new** has no team yet. Send them to a page that creates one, or call `create` after sign-up.
- **Payments:** a subscription can belong to the organization instead of a person. See
  [Payments](/docs/payments/#a-subscription-for-an-organization).
- **Finer permissions and groups inside a team** are options of the plugin. Its
  [documentation](https://better-auth.com/docs/plugins/organization) covers both.
- **The mobile app** needs `organizationClient()` in its own `auth-client.ts`.
