import { Console } from 'node:console';
import { PassThrough } from 'node:stream';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { askConfirm, releaseInput } from './terminal.js';

function fakeTerminal() {
  const stdin = Object.assign(new PassThrough(), { isTTY: true, isRaw: false });
  const setRawMode = vi.fn<(mode: boolean) => PassThrough>((mode) => {
    stdin.isRaw = mode;
    return stdin;
  });
  Object.assign(stdin, { setRawMode, ref: () => stdin, unref: () => stdin });

  vi.spyOn(process, 'stdin', 'get').mockReturnValue(stdin as unknown as typeof process.stdin);
  vi.spyOn(process.stdout, 'write').mockImplementation((...args: unknown[]) => {
    args.find((arg): arg is () => void => typeof arg === 'function')?.();
    return true;
  });
  vi.stubGlobal('console', Object.assign(Object.create(console), { Console }));
  return { stdin, setRawMode };
}

describe('prompts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('keeps the terminal in raw mode from one prompt to the next', async () => {
    const { stdin, setRawMode } = fakeTerminal();

    stdin.write('y');
    await expect(askConfirm('First?', false)).resolves.toBe(true);
    stdin.write('n');
    await expect(askConfirm('Second?', true)).resolves.toBe(false);
    expect(setRawMode.mock.calls).toEqual([[true]]);

    releaseInput();
    expect(setRawMode.mock.calls).toEqual([[true], [false]]);
  });
});
