import { Text, useAnimation } from 'ink';

import { ACCENT_COLOR, SPINNER_FRAMES, SPINNER_INTERVAL_MS } from '../ui.constants.js';

export function Spinner() {
  const { frame } = useAnimation({ interval: SPINNER_INTERVAL_MS });

  return <Text color={ACCENT_COLOR}>{SPINNER_FRAMES[frame % SPINNER_FRAMES.length]}</Text>;
}
