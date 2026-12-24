---
title: 'Testing'
description: 'Which kind of test to write for a change, where it goes, and what to check.'
section: 'Conventions'
order: 5
---

Tests sit beside the code they cover and check what a person or a client would notice. When you add a
rule, write the test that fails if someone removes it.

## Which test to write

| You changed                                               | Write                                       | File                    |
| --------------------------------------------------------- | ------------------------------------------- | ----------------------- |
| a pure function or a mapper                               | a plain unit test                           | `*.utils.spec.ts`       |
| limits or messages in a schema                            | a test that parses good and bad input       | `*.schema.spec.ts`      |
| a branch in a service                                     | a unit test, with its dependencies replaced | `*.service.spec.ts`     |
| an endpoint, or who may call it                           | an end-to-end test through the whole API    | `*.e2e.spec.ts`         |
| a form or a screen of the web app                         | a component test                            | `*.spec.tsx`            |
| something only real Postgres, Redis or storage can answer | an integration test                         | `*.integration.spec.ts` |

The first five run in `pnpm test`, without Docker or a network. The last needs the local services.
[The quality gate](/docs/quality-gate/) explains how each kind runs, and the one test that uses a
real browser.

## Test permissions end to end

Who may do something is the rule that costs most to get wrong, and a unit test with a pretend
session cannot prove it. Ask the real API, as someone who should be refused:

```ts title="apps/api/src/api/users/users.e2e.spec.ts"
it('protects /v1/users/me and returns the signed-in user after sign-up', async () => {
  const anonymous = await api.adapter.inject({ method: 'GET', url: '/v1/users/me' });
  expect(anonymous.statusCode).toBe(401);
```

For a record that belongs to someone, sign up two people and have the second ask for the first
one's.

## Test a component the way it is used

Find things by the label a person reads, act on them, and check what appears. Replace the network,
not the hook, so that the hook is tested along with the screen:

```tsx title="apps/web/src/features/users/components/UpdateProfileForm.spec.tsx"
const nameInput = screen.getByLabelText('Name');
await user.clear(nameInput);
await user.type(nameInput, 'A');
await user.click(screen.getByRole('button', { name: 'Save changes' }));

expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
```

The test keeps passing when you rewrite the component, and fails when the form stops working. A hook
rarely needs a test file of its own.

## Habits that keep tests useful

- **Say what should happen** in the name: "answers 404 when the user is gone".
- **Each test stands alone.** It creates the users and records it needs.
- **For a bug, write the failing test first.** Then you know it catches the bug.
- **Leave out tests that repeat the code**, such as one that checks a constant has its value.

The mobile app has tests for its functions, not yet for its screens. That is one more reason to keep
logic [out of the screens](/docs/components-and-hooks/).
