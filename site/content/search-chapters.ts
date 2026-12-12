// Public lookup for both current and cached v1 indexes, which do not carry
// display numbers. The manifest parity test keeps draft paths out of the browser.
export const numberedChapters = [
  { number: 1, id: 'G01', slug: 'a-page-and-a-system' },
  { number: 2, id: 'F01', slug: 'browser-foundations' },
  { number: 3, id: 'p1-course-boundaries', slug: 'p1-course-boundaries' },
  { number: 4, id: 'p2-course-card', slug: 'p2-course-card' },
  { number: 5, id: 'p2-one-less-click', slug: 'p2-one-less-click' },
  { number: 6, id: '05-enrolment-controls', slug: '05-enrolment-controls' },
  { number: 7, id: '06-colour-token-intent', slug: '06-colour-token-intent' },
  { number: 8, id: 'p2-component-state', slug: 'p2-component-state' },
  { number: 9, id: 'p2-form-wait', slug: 'p2-form-wait' },
  { number: 10, id: 'p2-two-windows', slug: 'p2-two-windows' },
  { number: 11, id: 'p2-first-screen', slug: 'p2-first-screen' },
  { number: 12, id: 'p3-request', slug: 'p3-request' },
  { number: 13, id: '04-api-contract', slug: '04-api-contract' },
  { number: 14, id: 'p3-turn-page', slug: 'p3-turn-page' },
  { number: 15, id: 'p3-private-handout', slug: 'p3-private-handout' },
  { number: 16, id: 'p3-callback', slug: 'p3-callback' },
  { number: 17, id: 'p3-new-file', slug: 'p3-new-file' },
  { number: 18, id: 'p4-derived', slug: 'p4-derived' },
  { number: 19, id: 'p4-enrolment-events', slug: 'p4-enrolment-events' },
  { number: 20, id: 'p4-last-seat', slug: 'p4-last-seat' },
  { number: 21, id: 'p4-roll-call', slug: 'p4-roll-call' },
  { number: 22, id: 'p4-who-owns-the-row', slug: 'p4-who-owns-the-row' },
  { number: 23, id: 'p4-sunday-report', slug: 'p4-sunday-report' },
  { number: 24, id: 'p5-opening-time', slug: 'p5-opening-time' },
  { number: 25, id: 'p5-first-minute', slug: 'p5-first-minute' },
  { number: 26, id: 'p5-receipt', slug: 'p5-receipt' },
  { number: 27, id: 'p5-handout-job', slug: 'p5-handout-job' },
  { number: 28, id: 'p5-two-imports', slug: 'p5-two-imports' },
  { number: 29, id: 'p5-replay', slug: 'p5-replay' },
  { number: 30, id: 'p6-room', slug: 'p6-room' },
  { number: 31, id: 'p6-recoverable-worker', slug: 'p6-recoverable-worker' },
  { number: 32, id: 'p6-converter-change', slug: 'p6-converter-change' },
  { number: 33, id: 'p6-cost', slug: 'p6-cost' },
  { number: 34, id: 'p6-compatible-change', slug: 'p6-compatible-change' },
  { number: 35, id: 'p6-release', slug: 'p6-release' },
  { number: 36, id: 'p7-slow-search', slug: 'p7-slow-search' },
  { number: 37, id: 'p7-small-sample', slug: 'p7-small-sample' },
  { number: 38, id: 'p7-queue-incident', slug: 'p7-queue-incident' },
  { number: 39, id: 'p7-return-traffic', slug: 'p7-return-traffic' },
  { number: 40, id: 'p7-restore', slug: 'p7-restore' },
  { number: 41, id: 'p7-reopen', slug: 'p7-reopen' },
  { number: 42, id: 'p8-ask', slug: 'p8-ask' },
  { number: 43, id: 'p8-reschedule', slug: 'p8-reschedule' },
  { number: 44, id: 'p8-stream', slug: 'p8-stream' },
  { number: 45, id: 'p8-handout-answer', slug: 'p8-handout-answer' },
  { number: 46, id: 'p8-good-answer', slug: 'p8-good-answer' },
  { number: 47, id: 'p8-release-decision', slug: 'p8-release-decision' },
  { number: 48, id: 'P810', slug: 'after-ai-finishes' },
  { number: 49, id: 'p8-return-to-reader', slug: 'p8-return-to-reader' },
];

export const chapterTopics: Readonly<Record<string, { zh: string[]; en: string[] }>> = {
  'p4-roll-call': {
    zh: ['事务', '超额报名', '并发'],
    en: ['transaction', 'transactions', 'overbooking', 'concurrency'],
  },
};

export function requestedChapter(normalized: string) {
  const match = /^(?:第 *(\d+) *章|chapter *(\d+))$/u.exec(normalized);
  return match ? numberedChapters.find(chapter => chapter.number === Number(match[1] ?? match[2])) : undefined;
}
