import type { IsoFrameHandler, IsoPlayer } from './iso.types';

// One clock per stage. `onFrame` draws and returns true while something still moves; the loop
// stops once nothing does, while paused, and while the stage is off screen. Under reduced motion
// each change draws exactly one still frame.
export function createIsoPlayer(onFrame: IsoFrameHandler): IsoPlayer {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    startedAt: performance.now(),
    pausedAt: 0,
    paused: false,
    visible: true,
    frame: 0,
  };

  function tick(): void {
    state.frame = 0;
    const now = state.paused ? state.pausedAt : performance.now();
    const moving = onFrame(now - state.startedAt, reduce.matches) && !reduce.matches;
    if (moving && !state.paused && state.visible) {
      schedule();
    }
  }

  function schedule(): void {
    state.frame ||= requestAnimationFrame(tick);
  }

  reduce.addEventListener('change', schedule);
  schedule();

  return {
    get paused() {
      return state.paused;
    },
    restart() {
      state.startedAt = performance.now();
      state.pausedAt = state.startedAt;
      schedule();
    },
    // Resuming shifts the start by the time spent paused, so the scene carries on without a jump.
    toggle() {
      const now = performance.now();
      if (state.paused) {
        state.startedAt += now - state.pausedAt;
      } else {
        state.pausedAt = now;
      }
      state.paused = !state.paused;
      schedule();
      return state.paused;
    },
    setVisible(visible) {
      state.visible = visible;
      schedule();
    },
  };
}
