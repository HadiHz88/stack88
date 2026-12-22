import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { postsContract } from '@stack88/contracts';
import type {
  CreatePostInput,
  MyPostListQuery,
  PostListQuery,
  PostPage,
  PostParams,
  Post as PostResponse,
  PostSlugParams,
  UpdatePostInput,
} from '@stack88/schemas';

import { AllowAnonymous, Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { PostsListService } from './posts-list.service.js';
import { PostsService } from './posts.service.js';

@Controller('posts')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly postsList: PostsListService,
  ) {}

  @Get()
  @AllowAnonymous()
  @ApiOperation({ summary: 'List published posts' })
  @ApiOkResponse({
    description: 'One page of published posts, without their bodies.',
    standardSchema: postsContract.list.response,
  })
  list(@Query({ schema: postsContract.list.query }) query: PostListQuery): Promise<PostPage> {
    return this.postsList.listPublished(query);
  }

  @Get('mine')
  @ApiOperation({ summary: 'List your posts, drafts included' })
  @ApiOkResponse({
    description: 'One page of your posts, without their bodies.',
    standardSchema: postsContract.listMine.response,
  })
  listMine(
    @Session() session: AuthSession,
    @Query({ schema: postsContract.listMine.query }) query: MyPostListQuery,
  ): Promise<PostPage> {
    return this.postsList.listMine(session.user.id, query);
  }

  @Get('by-slug/:slug')
  @AllowAnonymous()
  @ApiOperation({ summary: 'Read a post' })
  @ApiOkResponse({
    description: 'The post. Its author can read it as a draft too.',
    standardSchema: postsContract.getBySlug.response,
  })
  @ApiNotFoundResponse({ description: 'No such post, or it is someone else’s draft.' })
  getBySlug(
    @Session() session: AuthSession | null,
    @Param({ schema: postsContract.getBySlug.params }) { slug }: PostSlugParams,
  ): Promise<PostResponse> {
    return this.postsService.getBySlug(slug, session?.user);
  }

  @Post()
  @ApiOperation({ summary: 'Write a post' })
  @ApiCreatedResponse({
    description: 'The new post.',
    standardSchema: postsContract.create.response,
  })
  @ApiBadRequestResponse({
    description: 'A field is invalid, a category does not exist, or the cover was not uploaded.',
  })
  @ApiForbiddenResponse({ description: 'The cover was uploaded by someone else.' })
  @ApiConflictResponse({ description: 'Another post already has this title.' })
  create(
    @Session() session: AuthSession,
    @Body({ schema: postsContract.create.body }) body: CreatePostInput,
  ): Promise<PostResponse> {
    return this.postsService.create(session.user.id, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit a post, keeping its slug (its author or an admin)' })
  @ApiOkResponse({
    description: 'The edited post.',
    standardSchema: postsContract.update.response,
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
  ): Promise<PostResponse> {
    return this.postsService.update(id, session.user, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a post (its author or an admin)' })
  @ApiOkResponse({
    description: 'The deleted post.',
    standardSchema: postsContract.remove.response,
  })
  @ApiForbiddenResponse({ description: 'The post is someone else’s.' })
  @ApiNotFoundResponse({ description: 'No such post, or it is someone else’s draft.' })
  remove(
    @Session() session: AuthSession,
    @Param({ schema: postsContract.remove.params }) { id }: PostParams,
  ): Promise<PostResponse> {
    return this.postsService.remove(id, session.user);
  }
}
