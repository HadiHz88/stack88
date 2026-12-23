import { ACTIVE_ITEM_ATTRIBUTES } from './sliding-indicator.constants.js';
import type { IndicatorBox } from './sliding-indicator.types.js';

// Offsets ignore transforms, so a list inside a popup that is still scaling in measures right.
function measure(item: HTMLElement): IndicatorBox {
  return {
    left: item.offsetLeft,
    top: item.offsetTop,
    width: item.offsetWidth,
    height: item.offsetHeight,
  };
}

function isSameBox(a: IndicatorBox, b: IndicatorBox): boolean {
  return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
}

function place(indicator: HTMLElement, box: IndicatorBox): void {
  indicator.style.translate = `${box.left}px ${box.top}px`;
  indicator.style.width = `${box.width}px`;
  indicator.style.height = `${box.height}px`;
}

/**
 * Keeps `indicator` over the item of `list` matching `activeSelector`. It slides when another item
 * becomes active and jumps when the same one moves, so resizing or switching language never
 * trails behind the text.
 */
export function followActiveItem(
  list: HTMLElement,
  indicator: HTMLElement,
  activeSelector: string,
): () => void {
  let current: { item: HTMLElement; box: IndicatorBox } | null = null;

  function sync(): void {
    const item = list.querySelector<HTMLElement>(activeSelector);
    indicator.hidden = item === null;

    if (item === null) {
      current = null;
      return;
    }

    const box = measure(item);
    const isNewItem = current !== null && current.item !== item;

    if (current !== null && !isNewItem && isSameBox(current.box, box)) {
      return;
    }

    indicator.toggleAttribute('data-sliding', isNewItem);
    place(indicator, box);
    current = { item, box };
  }

  const resizes = new ResizeObserver(sync);

  function observeSizes(): void {
    resizes.disconnect();
    resizes.observe(list);

    for (const child of list.children) {
      if (child !== indicator) {
        resizes.observe(child);
      }
    }
  }

  const changes = new MutationObserver((records) => {
    if (records.some((record) => record.type === 'childList')) {
      observeSizes();
    }

    sync();
  });

  changes.observe(list, {
    attributeFilter: [...ACTIVE_ITEM_ATTRIBUTES],
    childList: true,
    subtree: true,
  });
  // Flipping the direction moves every item without resizing any of them.
  changes.observe(list.ownerDocument.documentElement, { attributeFilter: ['dir'] });
  observeSizes();
  sync();

  return () => {
    resizes.disconnect();
    changes.disconnect();
  };
}
