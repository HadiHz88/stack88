export const CACHE_DEFAULT_TTL_MS = 60_000;
export const REDIS_CONNECT_TIMEOUT_MS = 2_000;
export const CACHE_NAMESPACE = 'cache';
export const CACHE_LOGGER_CONTEXT = 'AppCacheModule';

// One script, so a crash between INCR and EXPIRE cannot leave a counter that never expires.
export const INCREMENT_WITH_TTL_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
return count
`;
