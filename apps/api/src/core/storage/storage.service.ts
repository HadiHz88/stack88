import type { StoredObject, UploadRequest, UploadTarget } from './storage.types.js';

export abstract class StorageService {
  abstract getUploadUrl(request: UploadRequest): Promise<UploadTarget>;

  abstract put(object: StoredObject): Promise<void>;

  abstract getUrl(key: string): Promise<string>;

  abstract delete(key: string): Promise<void>;
}
