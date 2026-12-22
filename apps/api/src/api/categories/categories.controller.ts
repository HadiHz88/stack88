import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { categoriesContract } from '@stack88/contracts';
import {
  ADMIN_ROLE,
  type Category,
  type CategoryListQuery,
  type CategoryPage,
  type CategoryParams,
  type SaveCategoryInput,
} from '@stack88/schemas';

import { AllowAnonymous, Roles } from '../../core/auth/auth.decorators.js';
import { CategoriesService } from './categories.service.js';

@Controller('categories')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @AllowAnonymous()
  @ApiOperation({ summary: 'List categories' })
  @ApiOkResponse({
    description: 'One page of categories, by name unless sorted otherwise.',
    standardSchema: categoriesContract.list.response,
  })
  list(
    @Query({ schema: categoriesContract.list.query }) query: CategoryListQuery,
  ): Promise<CategoryPage> {
    return this.categoriesService.list(query);
  }

  @Post()
  @Roles([ADMIN_ROLE])
  @ApiOperation({ summary: 'Create a category (admins only)' })
  @ApiCreatedResponse({
    description: 'The new category.',
    standardSchema: categoriesContract.create.response,
  })
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiConflictResponse({ description: 'Another category has this name.' })
  create(
    @Body({ schema: categoriesContract.create.body }) body: SaveCategoryInput,
  ): Promise<Category> {
    return this.categoriesService.create(body);
  }

  @Patch(':id')
  @Roles([ADMIN_ROLE])
  @ApiOperation({ summary: 'Rename a category, keeping its slug (admins only)' })
  @ApiOkResponse({
    description: 'The renamed category.',
    standardSchema: categoriesContract.rename.response,
  })
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiNotFoundResponse({ description: 'No category has this id.' })
  @ApiConflictResponse({ description: 'Another category has this name.' })
  rename(
    @Param({ schema: categoriesContract.rename.params }) { id }: CategoryParams,
    @Body({ schema: categoriesContract.rename.body }) body: SaveCategoryInput,
  ): Promise<Category> {
    return this.categoriesService.rename(id, body);
  }

  @Delete(':id')
  @Roles([ADMIN_ROLE])
  @ApiOperation({ summary: 'Delete a category and take it off its posts (admins only)' })
  @ApiOkResponse({
    description: 'The deleted category.',
    standardSchema: categoriesContract.remove.response,
  })
  @ApiForbiddenResponse({ description: 'The signed-in user is not an admin.' })
  @ApiNotFoundResponse({ description: 'No category has this id.' })
  remove(
    @Param({ schema: categoriesContract.remove.params }) { id }: CategoryParams,
  ): Promise<Category> {
    return this.categoriesService.remove(id);
  }
}
