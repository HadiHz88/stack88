import { Body, Controller, Param, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { projectsContract } from '@project-manager/contracts';
import type { CreateProjectInput, ProjectListQuery, ProjectParams } from '@project-manager/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { ProjectsService } from './projects.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Endpoint(projectsContract.list, {
    summary: 'List your projects',
    response: 'One page of your projects, newest first unless sorted otherwise.',
  })
  list(
    @Session() session: AuthSession,
    @Query({ schema: projectsContract.list.query }) query: ProjectListQuery,
  ) {
    return this.projectsService.list(session.user.id, query);
  }

  @Endpoint(projectsContract.get, {
    summary: 'Get one of your projects',
    response: 'The project.',
  })
  @ApiNotFoundResponse({ description: 'No project of yours has this id.' })
  get(
    @Session() session: AuthSession,
    @Param({ schema: projectsContract.get.params }) params: ProjectParams,
  ) {
    return this.projectsService.get(session.user.id, params.id);
  }

  @Endpoint(projectsContract.create, {
    summary: 'Create a project',
    response: 'The new project.',
  })
  create(
    @Session() session: AuthSession,
    @Body({ schema: projectsContract.create.body }) body: CreateProjectInput,
  ) {
    return this.projectsService.create(session.user.id, body);
  }

  @Endpoint(projectsContract.remove, {
    summary: 'Delete one of your projects and its tasks',
    response: 'The deleted project.',
  })
  @ApiNotFoundResponse({ description: 'No project of yours has this id.' })
  remove(
    @Session() session: AuthSession,
    @Param({ schema: projectsContract.remove.params }) params: ProjectParams,
  ) {
    return this.projectsService.remove(session.user.id, params.id);
  }
}
