import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  type StreamableFile,
} from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { postsContract } from '@stack88/contracts';
import {
  IMAGE_CONTENT_TYPES,
  type ImageUploadRequest,
  type PostCoverUpload,
} from '@stack88/schemas';

import { AllowAnonymous, Session } from '../../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../../core/auth/auth.types.js';
import { IMAGE_THROTTLE } from '../../../core/storage/image-uploads.constants.js';
import { postCoverParamsSchema } from './post-covers.schema.js';
import { PostCoversService } from './post-covers.service.js';
import type { PostCoverParams } from './post-covers.types.js';

@Controller('posts/covers')
export class PostCoversController {
  constructor(private readonly covers: PostCoversService) {}

  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Sign an upload for a post’s cover image' })
  @ApiOkResponse({
    description: 'Send the file with `PUT url` and these headers, then save the post with the key.',
    standardSchema: postsContract.createCoverUpload.response,
  })
  @ApiBadRequestResponse({ description: 'Not a PNG, JPEG, WebP or GIF, or over the size cap.' })
  @ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
  createUpload(
    @Session() session: AuthSession,
    @Body({ schema: postsContract.createCoverUpload.body }) body: ImageUploadRequest,
  ): Promise<PostCoverUpload> {
    return this.covers.createUpload(session.user.id, body);
  }

  // Public even for a draft: the random file name is the secret, only the author is ever told it,
  // and an <img> cannot send the desktop app's bearer token.
  @Get(':uploaderId/:fileName')
  @AllowAnonymous()
  @Throttle({ default: IMAGE_THROTTLE })
  @ApiOperation({ summary: 'A post’s cover image' })
  @ApiProduces(...IMAGE_CONTENT_TYPES)
  @ApiOkResponse({ description: 'The image file.' })
  @ApiNotFoundResponse({ description: 'No such cover, or it was replaced.' })
  cover(
    @Param({ schema: postCoverParamsSchema }) params: PostCoverParams,
    @Req() req: NodeRequest,
    @Res({ passthrough: true }) res: NodeResponse,
  ): Promise<StreamableFile | undefined> {
    return this.covers.serve(params, req, res);
  }
}
