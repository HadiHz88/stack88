import { Body, Controller, Param, Query } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { categoriesContract } from '@stack88/contracts';
import {
  ADMIN_ROLE,
  type CategoryListQuery,
  type CategoryParams,
  type SaveCategoryInput,
} from '@stack88/schemas';

import { AllowAnonymous, Roles } from '../../core/auth/auth.decorators.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { CategoriesService } from './categories.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Endpoint(categoriesContract.list, {
    summary: 'List categories',
    response: 'One page of categories, by name unless sorted otherwise.',
  })
  @AllowAnonymous()
  list(@Query({ schema: categoriesContract.list.query }) query: CategoryListQuery) {
    return this.categoriesService.list(query);
  }

  @Endpoint(categoriesContract.create, {
    summary: 'Create a category (admins only)',
    response: 'The new category.',
  })
  @Roles([ADMIN_ROLE])
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiConflictResponse({ description: 'Another category has this name.' })
  create(@Body({ schema: categoriesContract.create.body }) body: SaveCategoryInput) {
    return this.categoriesService.create(body);
  }

  @Endpoint(categoriesContract.rename, {
    summary: 'Rename a category, keeping its slug (admins only)',
    response: 'The renamed category.',
  })
  @Roles([ADMIN_ROLE])
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiNotFoundResponse({ description: 'No category has this id.' })
  @ApiConflictResponse({ description: 'Another category has this name.' })
  rename(
    @Param({ schema: categoriesContract.rename.params }) { id }: CategoryParams,
    @Body({ schema: categoriesContract.rename.body }) body: SaveCategoryInput,
  ) {
    return this.categoriesService.rename(id, body);
  }

  @Endpoint(categoriesContract.remove, {
    summary: 'Delete a category and take it off its posts (admins only)',
    response: 'The deleted category.',
  })
  @Roles([ADMIN_ROLE])
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiNotFoundResponse({ description: 'No category has this id.' })
  remove(@Param({ schema: categoriesContract.remove.params }) { id }: CategoryParams) {
    return this.categoriesService.remove(id);
  }
}
