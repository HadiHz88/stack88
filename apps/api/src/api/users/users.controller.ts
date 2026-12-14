import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Req,
  Res,
  type StreamableFile,
} from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { usersContract } from '@stack88/contracts';
import {
  USER_IMAGE_CONTENT_TYPES,
  type UpdateProfile,
  type User,
  type UserImageUpdate,
  type UserImageUpload,
  type UserImageUploadRequest,
} from '@stack88/schemas';

import { AllowAnonymous, Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { UserImagesService } from './user-images.service.js';
import { userImageParamsSchema } from './users.schema.js';
import { UsersService } from './users.service.js';
import type { UserImageParams } from './users.types.js';

@Controller('users')
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly userImages: UserImagesService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'The signed-in user' })
  @ApiOkResponse({ description: 'The session user.', standardSchema: usersContract.me.response })
  me(@Session() session: AuthSession): User {
    return this.usersService.toResponse(session.user);
  }

  @Patch('me')
  @ApiOperation({ summary: "Update the signed-in user's profile" })
  @ApiOkResponse({
    description: 'The updated user.',
    standardSchema: usersContract.updateMe.response,
  })
  async updateMe(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.updateMe.body }) body: UpdateProfile,
  ): Promise<User> {
    return this.usersService.toResponse(await this.usersService.update(session.user.id, body));
  }

  @Post('me/image/upload')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign an upload for a new profile image' })
  @ApiOkResponse({
    description: 'Send the file with `PUT url` and these headers, then confirm the key.',
    standardSchema: usersContract.createImageUpload.response,
  })
  @ApiBadRequestResponse({ description: 'Not a PNG, JPEG, WebP or GIF, or over the size cap.' })
  createImageUpload(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.createImageUpload.body }) body: UserImageUploadRequest,
  ): Promise<UserImageUpload> {
    return this.userImages.createUpload(session.user.id, body);
  }

  @Put('me/image')
  @ApiOperation({ summary: 'Make an uploaded file the profile image' })
  @ApiOkResponse({
    description: 'The user with the new image.',
    standardSchema: usersContract.updateImage.response,
  })
  @ApiForbiddenResponse({ description: 'The key was not signed for this user.' })
  @ApiNotFoundResponse({ description: 'Nothing was uploaded under the key.' })
  async updateImage(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.updateImage.body }) body: UserImageUpdate,
  ): Promise<User> {
    return this.usersService.toResponse(await this.userImages.update(session.user, body.key));
  }

  @Delete('me/image')
  @ApiOperation({ summary: 'Remove the profile image' })
  @ApiOkResponse({
    description: 'The user without an image.',
    standardSchema: usersContract.removeImage.response,
  })
  async removeImage(@Session() session: AuthSession): Promise<User> {
    return this.usersService.toResponse(await this.userImages.remove(session.user));
  }

  // Public like any avatar: the random file name is the secret, and an <img> cannot send the
  // desktop app's bearer token.
  @Get(':userId/image/:fileName')
  @AllowAnonymous()
  @ApiOperation({ summary: 'A profile image' })
  @ApiProduces(...USER_IMAGE_CONTENT_TYPES)
  @ApiOkResponse({ description: 'The image file.' })
  @ApiNotFoundResponse({ description: 'No such image, or it was replaced.' })
  image(
    @Param({ schema: userImageParamsSchema }) params: UserImageParams,
    @Req() req: NodeRequest,
    @Res({ passthrough: true }) res: NodeResponse,
  ): Promise<StreamableFile | undefined> {
    return this.userImages.serve(params, req, res);
  }
}
