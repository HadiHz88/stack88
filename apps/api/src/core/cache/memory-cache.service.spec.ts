import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MemoryCacheService } from './memory-cache.service.js';

describe('MemoryCacheService', () => {
  let cache: MemoryCacheService;

  beforeEach(() => {
    vi.useFakeTimers();
    cache = new MemoryCacheService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads back what it stored', async () => {
    await cache.set('session', { id: 'abc' });

    await expect(cache.get('session')).resolves.toEqual({ id: 'abc' });
  });

  it('reports a miss as undefined rather than null', async () => {
    await expect(cache.get('absent')).resolves.toBeUndefined();
  });

  it('stops serving an entry once its ttl has passed', async () => {
    await cache.set('token', 'value', 60);

    vi.advanceTimersByTime(59_000);
    await expect(cache.get('token')).resolves.toBe('value');

    vi.advanceTimersByTime(2_000);
    await expect(cache.get('token')).resolves.toBeUndefined();
  });

  it('keeps an entry stored without a ttl', async () => {
    await cache.set('forever', 'value');

    vi.advanceTimersByTime(86_400_000);
    await expect(cache.get('forever')).resolves.toBe('value');
  });

  it('serves a single-use entry exactly once', async () => {
    await cache.set('one-time', 'code');

    await expect(cache.getAndDelete('one-time')).resolves.toBe('code');
    await expect(cache.getAndDelete('one-time')).resolves.toBeUndefined();
  });

  it('counts up from one', async () => {
    await expect(cache.increment('hits', 60)).resolves.toBe(1);
    await expect(cache.increment('hits', 60)).resolves.toBe(2);
  });

  it('ends a counter window a fixed time after it opened, not after the last hit', async () => {
    await cache.increment('hits', 60);

    vi.advanceTimersByTime(50_000);
    await expect(cache.increment('hits', 60)).resolves.toBe(2);

    vi.advanceTimersByTime(11_000);
    await expect(cache.increment('hits', 60)).resolves.toBe(1);
  });
});
