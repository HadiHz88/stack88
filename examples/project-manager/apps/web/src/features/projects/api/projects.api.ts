import { projectsContract } from '@project-manager/contracts';
import type { CreateProjectInput, Project, ProjectPage } from '@project-manager/schemas';

import { callEndpoint } from '$/lib/api-client';

export function listProjects(page: number, signal?: AbortSignal): Promise<ProjectPage> {
  return callEndpoint(projectsContract.list, { query: { page }, signal });
}

export function getProject(id: string, signal?: AbortSignal): Promise<Project> {
  return callEndpoint(projectsContract.get, { params: { id }, signal });
}

export function createProject(body: CreateProjectInput): Promise<Project> {
  return callEndpoint(projectsContract.create, { body });
}

export function deleteProject(id: string): Promise<Project> {
  return callEndpoint(projectsContract.remove, { params: { id } });
}
