import {
  Controller,
  Get,
  NotFoundException,
  Put,
  Req,
  Res,
  VERSION_NEUTRAL,
  type StreamableFile,
} from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import {
  LocalDisk,
  receiveSignedUpload,
  serveSignedUrl,
  StorageDisk,
  type StorageWriteResult,
} from '@nestjs/storage';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

import { STORAGE_SIGNED_PATH } from '../../config/configs/storage.constants.js';
import { AllowAnonymous } from '../auth/auth.decorators.js';
import { MAX_SIGNED_UPLOAD_BYTES } from './storage.constants.js';

@ApiExcludeController()
@Controller({ path: STORAGE_SIGNED_PATH, version: VERSION_NEUTRAL })
@AllowAnonymous()
@SkipThrottle()
export class StorageSignedController {
  constructor(private readonly disk: StorageDisk) {}

  @Get()
  download(
    @Req() req: NodeRequest,
    @Res({ passthrough: true }) res: NodeResponse,
  ): Promise<StreamableFile | undefined> {
    if (!(this.disk instanceof LocalDisk)) {
      throw new NotFoundException();
    }

    return serveSignedUrl(this.disk, { req, res });
  }

  @Put()
  upload(
    @Req() req: NodeRequest,
    @Res({ passthrough: true }) res: NodeResponse,
  ): Promise<StorageWriteResult> {
    if (!(this.disk instanceof LocalDisk)) {
      throw new NotFoundException();
    }

    return receiveSignedUpload(this.disk, { req, res, maxSize: MAX_SIGNED_UPLOAD_BYTES });
  }
}
