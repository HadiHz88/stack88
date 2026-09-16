export type StoredObject = {
  key: string;
  body: Buffer;
  contentType: string;
};

export type UploadRequest = {
  key: string;
  contentType: string;
  contentLength: number;
};

export type UploadTarget = {
  key: string;
  // The client PUTs the bytes here with exactly these headers: both providers
  // grant the upload for one content type and one size, and reject anything else.
  url: string;
  headers: Record<string, string>;
  expiresAt: string;
};
