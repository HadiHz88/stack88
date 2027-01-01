import { z } from 'zod';

import { imageKeySchema, imageUploadRequestSchema } from './image-upload.schema.js';
import { USER_IMAGE_MAX_BYTES } from './user-image.constants.js';

export const userImageUploadRequestSchema = imageUploadRequestSchema(USER_IMAGE_MAX_BYTES);

export const userImageUpdateSchema = z.object({ key: imageKeySchema });
