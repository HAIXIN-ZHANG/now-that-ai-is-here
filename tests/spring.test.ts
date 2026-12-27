import assert from 'node:assert/strict';
import test from 'node:test';
import { swingTowards, type Swing } from '../site/components/landing/spring.ts';

const frame = 1 / 60;

test('a model swings open without passing its goal and comes to rest', () => {
  let swing: Swing = { at: 0, speed: 0 }, frames = 0;
  while (swing.at !== 1) {
    const next = swingTowards(swing, 1, frame);
    assert.ok(next.at > swing.at && next.at <= 1, 'frame ' + frames);
    swing = next;
    assert.ok(++frames < 120, 'Still moving after two seconds');
  }
  assert.deepEqual(swing, { at: 1, speed: 0 });
});

test('a reader who leaves half way turns the model back from where it is', () => {
  let swing: Swing = { at: 0, speed: 0 };
  while (swing.at < 0.5) swing = swingTowards(swing, 1, frame);
  const { at, speed } = swing;
  swing = swingTowards(swing, 0, frame);
  // It slows down first. It never jumps back to the start.
  assert.ok(Math.abs(swing.at - at) < 0.05 && swing.speed < speed);
  for (let i = 0; i < 120; i++) swing = swingTowards(swing, 0, frame);
  assert.deepEqual(swing, { at: 0, speed: 0 });
});

test('one long step after a background tab stays in range', () => {
  const { at } = swingTowards({ at: 0, speed: 0 }, 1, 30);
  assert.ok(at > 0 && at < 1);
});
