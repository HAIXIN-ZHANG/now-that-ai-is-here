import type { Page } from '@playwright/test';

// A fixture reset can cancel Next prefetches. WebKit reports the cancellation as
// a page error. Settle fixture loads only, leaving user actions and errors intact.
export function fixtureLoad(page: Page) {
  return page.context().browser()?.browserType().name() === 'webkit'
    ? { waitUntil: 'networkidle' as const }
    : {};
}

export async function settleBeforeReset(page: Page) {
  if (page.context().browser()?.browserType().name() === 'webkit') await page.waitForLoadState('networkidle');
}

// At a scene boundary, resizing the previous document can reveal new links
// and start prefetches that the fixture's immediate goto would cancel.
export async function setFixtureViewport(page: Page, size: { width: number; height: number }) {
  if (page.context().browser()?.browserType().name() === 'webkit' && page.url() !== 'about:blank') {
    await settleBeforeReset(page);
    await page.goto('about:blank');
  }
  await page.setViewportSize(size);
}
