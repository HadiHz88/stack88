import type { RequestDeadline } from './api.types.js';

// React Native's AbortSignal has neither `timeout()` nor `any()`, hence the controller and timer.
export function createRequestDeadline(
  timeoutMs: number,
  callerSignal?: AbortSignal,
): RequestDeadline {
  const controller = new AbortController();
  let timedOut = false;

  const abortWithCaller = (): void => {
    controller.abort(callerSignal?.reason);
  };
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  if (callerSignal?.aborted) {
    abortWithCaller();
  } else {
    callerSignal?.addEventListener('abort', abortWithCaller, { once: true });
  }

  return {
    signal: controller.signal,
    hasTimedOut: () => timedOut,
    clear: () => {
      clearTimeout(timer);
      callerSignal?.removeEventListener('abort', abortWithCaller);
    },
  };
}
