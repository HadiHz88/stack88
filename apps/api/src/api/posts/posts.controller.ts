import { Body, Controller, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { postsContract } from '@stack88/contracts';
import type {
  CreatePostInput,
  MyPostListQuery,
  PostListQuery,
  PostParams,
  PostSlugParams,
  UpdatePostInput,
} from '@stack88/schemas';

import { AllowAnonymous, Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { PostsListService } from './posts-list.service.js';
import { PostsService } from './posts.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly postsList: PostsListService,
  ) {}

  @Endpoint(postsContract.list, {
    summary: 'List published posts',
    response: 'One page of published posts, without their bodies.',
  })
  @AllowAnonymous()
  list(@Query({ schema: postsContract.list.query }) query: PostListQuery) {
    return this.postsList.listPublished(query);
  }

  @Endpoint(postsContract.listMine, {
    summary: 'List your posts, drafts included',
    response: 'One page of your posts, without their bodies.',
  })
  listMine(
    @Session() session: AuthSession,
    @Query({ schema: postsContract.listMine.query }) query: MyPostListQuery,
  ) {
    return this.postsList.listMine(session.user.id, query);
  }

  @Endpoint(postsContract.getBySlug, {
    summary: 'Read a post',
    response: 'The post. Its author can read it as a draft too.',
  })
  @AllowAnonymous()
  @ApiNotFoundResponse({ description: 'No such post, or it is someone else’s draft.' })
  getBySlug(
    @Session() session: AuthSession | null,
    @Param({ schema: postsContract.getBySlug.params }) { slug }: PostSlugParams,
  ) {
    return this.postsService.getBySlug(slug, session?.user);
  }

  @Endpoint(postsContract.create, {
    summary: 'Write a post',
    response: 'The new post.',
  })
  @ApiBadRequestResponse({
    description: 'A field is invalid, a category does not exist, or the cover was not uploaded.',
  })
  @ApiForbiddenResponse({ description: 'The cover was uploaded by someone else.' })
  @ApiConflictResponse({ description: 'Another post already has this title.' })
  create(
    @Session() session: AuthSession,
    @Body({ schema: postsContract.create.body }) body: CreatePostInput,
  ) {
    return this.postsService.create(session.user.id, body);
  }

  @Endpoint(postsContract.update, {
    summary: 'Edit a post, keeping its slug (its author or an admin)',
    response: 'The edited post.',
  })
  @ApiBadRequestResponse({
    description: 'A field is invalid, a category does not exist, or the cover was not uploaded.',
  })
  @ApiForbiddenResponse({
    description: 'The post is someone else’s, or the new cover was uploaded by someone else.',
  })
  @ApiNotFoundResponse({ description: 'No such post, or it is someone else’s draft.' })
  update(
    @Session() session: AuthSession,
    @Param({ schema: postsContract.update.params }) { id }: PostParams,
    @Body({ schema: postsContract.update.body }) body: UpdatePostInput,
  ) {
    return this.postsService.update(id, session.user, body);
  }

  @Endpoint(postsContract.remove, {
    summary: 'Delete a post (its author or an admin)',
    response: 'The deleted post.',
  })
  @ApiForbiddenResponse({ description: 'The post is someone else’s.' })
  @ApiNotFoundResponse({ description: 'No such post, or it is someone else’s draft.' })
  remove(
    @Session() session: AuthSession,
    @Param({ schema: postsContract.remove.params }) { id }: PostParams,
  ) {
    return this.postsService.remove(id, session.user);
  }
}
