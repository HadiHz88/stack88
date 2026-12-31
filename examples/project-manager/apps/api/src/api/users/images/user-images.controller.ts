import { Body, Controller, Get, Param, Req, Res, type StreamableFile } from '@nestjs/common';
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
import { Throttle } from '@nestjs/throttler';

import { usersContract } from '@project-manager/contracts';
import {
  IMAGE_CONTENT_TYPES,
  type ImageUploadRequest,
  type UserImageUpdate,
} from '@project-manager/schemas';

import { AllowAnonymous, Session } from '../../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../../core/auth/auth.types.js';
import { Endpoint } from '../../../core/http/endpoint.decorators.js';
import { IMAGE_THROTTLE } from '../../../core/storage/image-uploads.constants.js';
import { toUser } from '../users.mapper.js';
import { userImageParamsSchema } from './user-images.schema.js';
import { UserImagesService } from './user-images.service.js';
import type { UserImageParams } from './user-images.types.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class UserImagesController {
  constructor(private readonly userImages: UserImagesService) {}

  @Endpoint(usersContract.createImageUpload, {
    summary: 'Sign an upload for a new profile image',
    response: 'Send the file with `PUT url` and these headers, then confirm the key.',
  })
  @ApiBadRequestResponse({ description: 'Not a PNG, JPEG, WebP or GIF, or over the size cap.' })
  createImageUpload(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.createImageUpload.body }) body: ImageUploadRequest,
  ) {
    return this.userImages.createUpload(session.user.id, body);
  }

  @Endpoint(usersContract.updateImage, {
    summary: 'Make an uploaded file the profile image',
    response: 'The user with the new image.',
  })
  @ApiForbiddenResponse({ description: 'The key was not signed for this user.' })
  @ApiNotFoundResponse({ description: 'Nothing was uploaded under the key.' })
  async updateImage(
    @Session() session: AuthSession,
    @Body({ schema: usersContract.updateImage.body }) body: UserImageUpdate,
  ) {
    return toUser(await this.userImages.update(session.user, body.key));
  }

  @Endpoint(usersContract.removeImage, {
    summary: 'Remove the profile image',
    response: 'The user without an image.',
  })
  async removeImage(@Session() session: AuthSession) {
    return toUser(await this.userImages.remove(session.user));
  }

  // Public like any avatar: the random file name is the secret, and an <img> cannot send the
  // desktop app's bearer token.
  @Get('users/:userId/image/:fileName')
  @AllowAnonymous()
  @Throttle({ default: IMAGE_THROTTLE })
  @ApiOperation({ summary: 'A profile image' })
  @ApiProduces(...IMAGE_CONTENT_TYPES)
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
