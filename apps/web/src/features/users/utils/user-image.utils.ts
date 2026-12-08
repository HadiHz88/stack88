import {
  USER_IMAGE_MAX_BYTES,
  userImageContentTypeSchema,
  type UserImageUploadRequest,
} from '@stack88/schemas';

import { UserImageFileError } from '$/features/users/model/user-image-file.error';

// The same checks the API makes, so a wrong file fails before anything is sent.
export function toUserImageUploadRequest(
  file: Pick<File, 'type' | 'size'>,
): UserImageUploadRequest {
  const contentType = userImageContentTypeSchema.safeParse(file.type);

  if (!contentType.success) {
    throw new UserImageFileError('type');
  }

  if (file.size === 0 || file.size > USER_IMAGE_MAX_BYTES) {
    throw new UserImageFileError('size');
  }

  return { contentType: contentType.data, contentLength: file.size };
}
