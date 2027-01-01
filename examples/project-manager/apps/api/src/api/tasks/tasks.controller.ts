import { Body, Controller, Param } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { tasksContract } from '@project-manager/contracts';
import type {
  CreateTaskInput,
  ProjectTasksParams,
  TaskParams,
  UpdateTaskInput,
} from '@project-manager/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { TasksService } from './tasks.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Endpoint(tasksContract.list, {
    summary: 'List the tasks of a project',
    response: 'Every task of the project, oldest first.',
  })
  @ApiNotFoundResponse({ description: 'No project of yours has this id.' })
  list(
    @Session() session: AuthSession,
    @Param({ schema: tasksContract.list.params }) params: ProjectTasksParams,
  ) {
    return this.tasksService.list(session.user.id, params.projectId);
  }

  @Endpoint(tasksContract.create, {
    summary: 'Add a task to a project',
    response: 'The new task.',
  })
  @ApiNotFoundResponse({ description: 'No project of yours has this id.' })
  create(
    @Session() session: AuthSession,
    @Param({ schema: tasksContract.create.params }) params: ProjectTasksParams,
    @Body({ schema: tasksContract.create.body }) body: CreateTaskInput,
  ) {
    return this.tasksService.create(session.user.id, params.projectId, body);
  }

  @Endpoint(tasksContract.update, {
    summary: 'Change the status of a task',
    response: 'The updated task.',
  })
  @ApiNotFoundResponse({ description: 'No task of yours has this id.' })
  update(
    @Session() session: AuthSession,
    @Param({ schema: tasksContract.update.params }) params: TaskParams,
    @Body({ schema: tasksContract.update.body }) body: UpdateTaskInput,
  ) {
    return this.tasksService.update(session.user.id, params.id, body);
  }

  @Endpoint(tasksContract.remove, {
    summary: 'Delete a task',
    response: 'The deleted task.',
  })
  @ApiNotFoundResponse({ description: 'No task of yours has this id.' })
  remove(
    @Session() session: AuthSession,
    @Param({ schema: tasksContract.remove.params }) params: TaskParams,
  ) {
    return this.tasksService.remove(session.user.id, params.id);
  }
}
