import { postsContract } from '@stack88/contracts';
import { POST_COVER_MAX_BYTES, type PostCoverUpload } from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';
import { uploadToSignedUrl } from '$/lib/signed-upload.utils';
import { toImageUploadRequest } from '$/shared/utils/image-file.utils';

export async function uploadCover(file: File): Promise<PostCoverUpload> {
  const upload = await callEndpoint(postsContract.createCoverUpload, {
    body: toImageUploadRequest(file, POST_COVER_MAX_BYTES),
  });
  await uploadToSignedUrl(upload, file);

  return upload;
}
