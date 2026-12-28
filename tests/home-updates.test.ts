import assert from 'node:assert/strict';
import test from 'node:test';
import { shelfIsOpen } from '../site/config/shelf-open.ts';
import { homeUpdates } from '../site/content/home-updates.ts';

test('the home page names what is new once for each section, the latest first', () => {
  const rows = homeUpdates('zh'), names = rows.map(({ place }) => place.split(' · ')[0]);
  assert.deepEqual(new Set(names), new Set(['慢慢读', '动手做', ...shelfIsOpen ? ['随便写'] : []]));
  assert.equal(names.length, shelfIsOpen ? 3 : 2);
  assert.deepEqual(rows.map(({ date }) => date), rows.map(({ date }) => date).sort().reverse());
  const [english, ...others] = homeUpdates('en');
  assert.ok(!others.length && english.href.startsWith('/') && !english.href.startsWith('/zh/'));
});
