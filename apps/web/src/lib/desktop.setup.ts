import { isDesktop } from './desktop.utils';

if (isDesktop()) {
  document.documentElement.dataset['desktop'] = '';
}
