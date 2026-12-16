import type { Page } from '@playwright/test';

function isWebKit(page: Page) {
  return page.context().browser()?.browserType().name() === 'webkit';
}

// WebKit uses Option-Tab to include links and other non-text controls in keyboard navigation.
export function tabKey(page: Page, reverse = false) {
  return (reverse ? 'Shift+' : '') + (isWebKit(page) ? 'Alt+' : '') + 'Tab';
}

// WebKit starts a native horizontal scroll while the arrow is held.
export function scrollKeyOptions(page: Page) {
  return isWebKit(page) ? { delay: 140 } : undefined;
}
