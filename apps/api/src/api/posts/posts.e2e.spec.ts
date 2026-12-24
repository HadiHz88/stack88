import { getDrizzleToken } from '@nestjs/drizzle';
import { SchedulerRegistry } from '@nestjs/schedule';
import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  apiErrorSchema,
  categorySchema,
  ERROR_CODES,
  postPageSchema,
  postSchema,
  type Post,
  type PostPage,
} from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import { users } from '../../database/schema/users.js';
import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp, TestUser } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';
import { PUBLISH_DUE_POSTS_JOB } from './posts.constants.js';

const PASSWORD = 'super-secure-password';
const people = {
  admin: { name: 'Margaret Hamilton', email: 'margaret@example.com', password: PASSWORD },
  ada: { name: 'Ada Lovelace', email: 'ada@example.com', password: PASSWORD },
  grace: { name: 'Grace Hopper', email: 'grace@example.com', password: PASSWORD },
} satisfies Record<string, TestUser>;
const MISSING_ID = '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13';

type Person = keyof typeof people;

describe('Posts (e2e)', () => {
  let api: TestApp;
  const cookies: Partial<Record<Person, string>> = {};

  const send = (
    who: Person | 'anyone',
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    payload?: unknown,
  ) =>
    api.adapter.inject({
      method,
      url,
      headers: {
        ...WEB_JSON_HEADERS,
        ...(who === 'anyone' ? {} : { cookie: cookies[who] ?? '' }),
      },
      ...(payload === undefined ? {} : { payload: JSON.stringify(payload) }),
    });

  const write = async (who: Person, payload: Record<string, unknown>): Promise<Post> => {
    const response = await send(who, 'POST', '/v1/posts', payload);
    expect(response.statusCode).toBe(201);
    return postSchema.parse(response.json());
  };

  const list = async (who: Person | 'anyone', url: string): Promise<PostPage> => {
    const response = await send(who, 'GET', url);
    expect(response.statusCode).toBe(200);
    return postPageSchema.parse(response.json());
  };

  const createCategory = async (name: string): Promise<string> => {
    const response = await send('admin', 'POST', '/v1/categories', { name });
    return categorySchema.parse(response.json()).id;
  };

  const titles = (page: PostPage) => page.items.map(({ title }) => title);
  const slugUrl = (slug: string) => `/v1/posts/by-slug/${encodeURIComponent(slug)}`;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    for (const who of Object.keys(people) as Person[]) {
      cookies[who] = await signUp(api.adapter, people[who]);
    }
    await api.app
      .get<DrizzleDb>(getDrizzleToken())
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.email, people.admin.email));

    return api.close;
  });

  it('publishes a post anyone can read, without the author’s email', async () => {
    const post = await write('ada', {
      title: 'مرحبًا بالعالم',
      body: 'First.',
      status: 'published',
    });

    const response = await send('anyone', 'GET', slugUrl(post.slug));
    expect(response.statusCode).toBe(200);
    expect(postSchema.parse(response.json())).toEqual(post);
    expect(response.body).toContain(people.ada.name);
    expect(response.body).not.toContain(people.ada.email);
  });

  it('keeps a draft to its author, from readers and admins alike', async () => {
    const draft = await write('ada', { title: 'Unfinished thoughts' });
    expect(draft.status).toBe('draft');

    expect((await send('ada', 'GET', slugUrl(draft.slug))).statusCode).toBe(200);
    expect(titles(await list('ada', '/v1/posts/mine?status=draft'))).toEqual([draft.title]);
    expect(await list('anyone', '/v1/posts?q=unfinished')).toMatchObject({ items: [], total: 0 });
    expect(await list('grace', '/v1/posts/mine')).toMatchObject({ items: [], total: 0 });

    const hidden = await Promise.all([
      send('anyone', 'GET', slugUrl(draft.slug)),
      send('grace', 'GET', slugUrl(draft.slug)),
      send('admin', 'GET', slugUrl(draft.slug)),
      send('grace', 'PATCH', `/v1/posts/${draft.id}`, { status: 'published' }),
      send('admin', 'DELETE', `/v1/posts/${draft.id}`),
    ]);
    expect(hidden.map((response) => response.statusCode)).toEqual([404, 404, 404, 404, 404]);
  });

  it('asks for a session to write or to list your own posts', async () => {
    const responses = await Promise.all([
      send('anyone', 'GET', '/v1/posts/mine'),
      send('anyone', 'POST', '/v1/posts', { title: 'Anonymous' }),
      send('anyone', 'DELETE', `/v1/posts/${MISSING_ID}`),
    ]);

    expect(responses.map((response) => response.statusCode)).toEqual([401, 401, 401]);
  });

  it('filters by category, with a total and pages that count each post once', async () => {
    const [science, history] = [await createCategory('Science'), await createCategory('History')];
    for (const title of ['Atoms', 'Bridges', 'Comets']) {
      await write('grace', { title, status: 'published', categoryIds: [science, history] });
    }
    await write('grace', { title: 'Dynasties', status: 'published', categoryIds: [history] });
    await write('grace', { title: 'Electrons', categoryIds: [science] });

    const first = await list('anyone', '/v1/posts?category=science&sort=title&pageSize=2');
    expect(titles(first)).toEqual(['Atoms', 'Bridges']);
    expect(first.total).toBe(3);
    expect(first.items[0]?.categories.map(({ name }) => name)).toEqual(['History', 'Science']);

    const second = await list('anyone', '/v1/posts?category=science&sort=title&pageSize=2&page=2');
    expect(titles(second)).toEqual(['Comets']);

    expect((await list('anyone', '/v1/posts?category=history&q=dyn')).total).toBe(1);
    expect((await list('anyone', '/v1/posts?category=nothing')).total).toBe(0);
    expect((await list('grace', '/v1/posts/mine?category=science')).total).toBe(4);
  });

  it('answers 409 for a title already in use', async () => {
    await write('ada', { title: 'Only once' });

    const response = await send('grace', 'POST', '/v1/posts', { title: 'Only ONCE!' });
    expect(response.statusCode).toBe(409);
    expect(apiErrorSchema.parse(response.json()).errorCode).toBe(ERROR_CODES.NAME_TAKEN);
  });

  it('saves nothing when a category does not exist', async () => {
    const created = await send('ada', 'POST', '/v1/posts', {
      title: 'Half written',
      categoryIds: [MISSING_ID],
    });
    expect(created.statusCode).toBe(400);
    expect(apiErrorSchema.parse(created.json()).errorCode).toBe(ERROR_CODES.CATEGORY_NOT_FOUND);
    expect((await list('ada', '/v1/posts/mine?q=half')).total).toBe(0);

    const art = await createCategory('Art');
    const post = await write('ada', { title: 'Untouched', categoryIds: [art] });
    const updated = await send('ada', 'PATCH', `/v1/posts/${post.id}`, {
      title: 'Changed',
      categoryIds: [MISSING_ID],
    });
    expect(updated.statusCode).toBe(400);
    const unchanged = await send('ada', 'GET', slugUrl(post.slug));
    expect(postSchema.parse(unchanged.json())).toEqual(post);
  });

  it('edits only what is sent, and keeps the slug', async () => {
    const [food, garden] = [await createCategory('Food'), await createCategory('Garden')];
    const post = await write('ada', { title: 'Tomatoes', body: 'Red.', categoryIds: [food] });
    const edit = async (payload: unknown) =>
      postSchema.parse((await send('ada', 'PATCH', `/v1/posts/${post.id}`, payload)).json());

    const retitled = await edit({ title: 'Better tomatoes' });
    expect(retitled).toMatchObject({ slug: 'tomatoes', body: 'Red.', categories: [{ id: food }] });

    const moved = await edit({ categoryIds: [garden, garden] });
    expect(moved.title).toBe('Better tomatoes');
    expect(moved.categories.map(({ id }) => id)).toEqual([garden]);
    expect(Date.parse(moved.updatedAt)).toBeGreaterThan(Date.parse(post.updatedAt));

    expect((await edit({ categoryIds: [] })).categories).toEqual([]);
  });

  it('lets the author and admins change a published post, and nobody else', async () => {
    const post = await write('ada', { title: 'Shared', status: 'published' });
    const url = `/v1/posts/${post.id}`;

    expect((await send('grace', 'PATCH', url, { title: 'Mine' })).statusCode).toBe(403);
    expect((await send('grace', 'DELETE', url)).statusCode).toBe(403);

    const edited = await send('admin', 'PATCH', url, { title: 'Moderated' });
    expect(postSchema.parse(edited.json())).toMatchObject({
      title: 'Moderated',
      author: { name: people.ada.name },
    });

    const removed = await send('ada', 'DELETE', url);
    expect(postSchema.parse(removed.json()).id).toBe(post.id);
    expect((await send('anyone', 'GET', slugUrl(post.slug))).statusCode).toBe(404);
  });

  it('publishes a scheduled draft once its time has come', async () => {
    const tick = () =>
      api.app.get(SchedulerRegistry).getCronJob(PUBLISH_DUE_POSTS_JOB).fireOnTick();
    const hour = 60 * 60 * 1000;
    const past = new Date(Date.now() - hour).toISOString();
    const future = new Date(Date.now() + hour).toISOString();
    const due = await write('ada', { title: 'Due', publishAt: past });
    const later = await write('ada', { title: 'Later', publishAt: future });
    const unscheduled = await write('ada', { title: 'Unscheduled' });
    expect(due).toMatchObject({ status: 'draft', publishAt: past });
    expect((await send('anyone', 'GET', slugUrl(due.slug))).statusCode).toBe(404);

    await tick();

    const read = await send('anyone', 'GET', slugUrl(due.slug));
    expect(postSchema.parse(read.json())).toMatchObject({ status: 'published', publishAt: null });
    for (const { slug } of [later, unscheduled]) {
      expect((await send('anyone', 'GET', slugUrl(slug))).statusCode).toBe(404);
    }

    const retitled = await send('ada', 'PATCH', `/v1/posts/${later.id}`, { title: 'Later on' });
    expect(postSchema.parse(retitled.json()).publishAt).toBe(future);

    // Back to a draft, the post stays one: its date went when it was published.
    await send('ada', 'PATCH', `/v1/posts/${due.id}`, { status: 'draft' });
    await tick();
    expect((await send('anyone', 'GET', slugUrl(due.slug))).statusCode).toBe(404);
  });

  it('keeps a post when one of its categories is deleted', async () => {
    const category = await createCategory('Fleeting');
    const post = await write('ada', { title: 'Survivor', categoryIds: [category] });

    expect((await send('admin', 'DELETE', `/v1/categories/${category}`)).statusCode).toBe(200);

    const after = await send('ada', 'GET', slugUrl(post.slug));
    expect(postSchema.parse(after.json()).categories).toEqual([]);
  });

  it('deletes the posts of someone who deletes their account', async () => {
    const leaver = { name: 'Joan Clarke', email: 'joan@example.com', password: PASSWORD };
    const headers = { ...WEB_JSON_HEADERS, cookie: await signUp(api.adapter, leaver) };
    const created = await api.adapter.inject({
      method: 'POST',
      url: '/v1/posts',
      headers,
      payload: JSON.stringify({ title: 'So long', status: 'published' }),
    });
    const { slug } = postSchema.parse(created.json());
    expect((await send('anyone', 'GET', slugUrl(slug))).statusCode).toBe(200);

    const deleted = await api.adapter.inject({
      method: 'POST',
      url: '/v1/users/me/delete',
      headers,
      payload: JSON.stringify({ proof: { password: PASSWORD } }),
    });

    expect(deleted.statusCode).toBe(200);
    expect((await send('anyone', 'GET', slugUrl(slug))).statusCode).toBe(404);
  });
});
