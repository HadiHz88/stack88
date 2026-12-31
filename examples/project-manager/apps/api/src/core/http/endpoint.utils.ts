import { VERSION_NEUTRAL } from '@nestjs/common';

import { VERSIONED_PATH_PATTERN } from './endpoint.constants.js';
import type { VersionedPath } from './endpoint.types.js';

export function splitVersion(contractPath: string): VersionedPath {
  const { version, path } = VERSIONED_PATH_PATTERN.exec(contractPath)?.groups ?? {};

  return version && path ? { version, path } : { version: VERSION_NEUTRAL, path: contractPath };
}
