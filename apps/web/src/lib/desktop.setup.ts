import { isDesktop, isMacDesktop } from './desktop.utils';

if (isDesktop()) {
  document.documentElement.dataset['desktop'] = isMacDesktop() ? 'macos' : '';
}
