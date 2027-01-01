import { beforeAll, describe, expect, it } from 'vitest';

import { projectPageSchema, projectSchema, taskSchema } from '@project-manager/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';

describe('Projects and tasks (e2e)', () => {
  let api: TestApp;
  let ada: string;
  let grace: string;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    const password = 'super-secure-password';
    ada = await signUp(api.adapter, { name: 'Ada', email: 'ada@example.com', password });
    grace = await signUp(api.adapter, { name: 'Grace', email: 'grace@example.com', password });
    return api.close;
  });

  function send(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    url: string,
    cookie: string,
    body?: object,
  ) {
    return api.adapter.inject({
      method,
      url,
      headers: { ...WEB_JSON_HEADERS, cookie },
      ...(body === undefined ? {} : { payload: JSON.stringify(body) }),
    });
  }

  async function createProject(cookie: string, name: string) {
    const response = await send('POST', '/v1/projects', cookie, { name });
    expect(response.statusCode).toBe(201);
    return projectSchema.parse(response.json());
  }

  it('answers 401 without a session', async () => {
    const response = await api.adapter.inject({ method: 'GET', url: '/v1/projects' });

    expect(response.statusCode).toBe(401);
  });

  it('takes a task from to do to done', async () => {
    const project = await createProject(ada, 'Website');
    const tasksUrl = `/v1/projects/${project.id}/tasks`;

    const created = await send('POST', tasksUrl, ada, { title: 'Write the copy' });
    expect(created.statusCode).toBe(201);
    const task = taskSchema.parse(created.json());
    expect(task.status).toBe('todo');

    const updated = await send('PATCH', `/v1/tasks/${task.id}`, ada, { status: 'done' });
    expect(updated.json()).toMatchObject({ id: task.id, status: 'done' });

    const list = await send('GET', tasksUrl, ada);
    expect(list.json()).toEqual([updated.json()]);

    expect((await send('DELETE', `/v1/tasks/${task.id}`, ada)).statusCode).toBe(200);
    expect((await send('GET', tasksUrl, ada)).json()).toEqual([]);
  });

  it('rejects a blank title and an unknown status', async () => {
    const project = await createProject(ada, 'Validation');
    const tasksUrl = `/v1/projects/${project.id}/tasks`;
    expect((await send('POST', tasksUrl, ada, { title: '  ' })).statusCode).toBe(400);

    const task = taskSchema.parse((await send('POST', tasksUrl, ada, { title: 'Real' })).json());
    const url = `/v1/tasks/${task.id}`;
    expect((await send('PATCH', url, ada, { status: 'blocked' })).statusCode).toBe(400);
  });

  it('hides projects and tasks from other users', async () => {
    const project = await createProject(ada, 'Private');
    const projectUrl = `/v1/projects/${project.id}`;
    const task = taskSchema.parse(
      (await send('POST', `${projectUrl}/tasks`, ada, { title: 'Secret' })).json(),
    );

    const list = await send('GET', '/v1/projects', grace);
    expect(projectPageSchema.parse(list.json()).items).toEqual([]);

    const attempts = await Promise.all([
      send('GET', projectUrl, grace),
      send('DELETE', projectUrl, grace),
      send('GET', `${projectUrl}/tasks`, grace),
      send('POST', `${projectUrl}/tasks`, grace, { title: 'Mine now' }),
      send('PATCH', `/v1/tasks/${task.id}`, grace, { status: 'done' }),
      send('DELETE', `/v1/tasks/${task.id}`, grace),
    ]);
    expect(attempts.map((response) => response.statusCode)).toEqual([404, 404, 404, 404, 404, 404]);
  });

  it('deletes the tasks with their project', async () => {
    const project = await createProject(ada, 'Short-lived');
    const projectUrl = `/v1/projects/${project.id}`;
    const task = taskSchema.parse(
      (await send('POST', `${projectUrl}/tasks`, ada, { title: 'Gone soon' })).json(),
    );

    expect((await send('DELETE', projectUrl, ada)).statusCode).toBe(200);
    expect((await send('GET', projectUrl, ada)).statusCode).toBe(404);
    expect((await send('DELETE', `/v1/tasks/${task.id}`, ada)).statusCode).toBe(404);
  });
});
