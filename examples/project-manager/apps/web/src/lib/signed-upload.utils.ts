import type { ImageUpload } from '@project-manager/schemas';

// Straight to the signed URL, which may be a bucket: no API base URL, cookies or JSON.
export async function uploadToSignedUrl(upload: ImageUpload, file: Blob): Promise<void> {
  const response = await fetch(upload.url, {
    method: upload.method,
    headers: upload.headers,
    body: file,
  });

  if (!response.ok) {
    throw new Error(`The signed upload failed with status ${response.status}`);
  }
}
