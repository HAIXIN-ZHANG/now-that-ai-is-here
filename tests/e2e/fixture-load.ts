import type { Page } from '@playwright/test';

// A fixture reset can cancel Next prefetches. WebKit reports the cancellation as
// a page error. Settle fixture loads only, leaving user actions and errors intact.
export function fixtureLoad(page: Page) {
  return page.context().browser()?.browserType().name() === 'webkit'
    ? { waitUntil: 'networkidle' as const }
    : {};
}

// Next queues its prefetches. Leaving cancels the open ones, the queue moves on, and WebKit
// reports each request that starts in the closing document as a page error.
export async function settleBeforeReset(page: Page) {
  if (page.context().browser()?.browserType().name() === 'webkit') await page.waitForLoadState('networkidle');
}

// A link inside the site keeps the document, whose one networkidle has already passed.
// Wait for the same 500 ms without network activity. The local preview answers well within it.
export async function settleAfterSiteLink(page: Page) {
  if (page.context().browser()?.browserType().name() !== 'webkit') return;
  await new Promise<void>(resolve => {
    let timer: NodeJS.Timeout;
    const active = () => { clearTimeout(timer); timer = setTimeout(quiet, 500); };
    const quiet = () => {
      page.off('request', active); page.off('requestfinished', active); page.off('requestfailed', active);
      resolve();
    };
    page.on('request', active); page.on('requestfinished', active); page.on('requestfailed', active);
    active();
  });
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
