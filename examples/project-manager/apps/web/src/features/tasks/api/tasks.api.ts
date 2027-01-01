import { tasksContract } from '@project-manager/contracts';
import type { CreateTaskInput, Task, TaskStatus } from '@project-manager/schemas';

import { callEndpoint } from '$/lib/api-client';

export function listTasks(projectId: string, signal?: AbortSignal): Promise<Task[]> {
  return callEndpoint(tasksContract.list, { params: { projectId }, signal });
}

export function createTask(projectId: string, body: CreateTaskInput): Promise<Task> {
  return callEndpoint(tasksContract.create, { params: { projectId }, body });
}

export function updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
  return callEndpoint(tasksContract.update, { params: { id }, body: { status } });
}

export function deleteTask(id: string): Promise<Task> {
  return callEndpoint(tasksContract.remove, { params: { id } });
}
