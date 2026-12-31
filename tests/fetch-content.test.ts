import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { snapshotFile } from '../site/content/backend-content.ts';

test('the build asks again while the backend is busy with another snapshot', async context => {
  const folder = mkdtempSync(path.join(tmpdir(), 'snapshot-')), body = JSON.stringify({ release: null, works: [{}], items: [{}] });
  let asked = 0;
  const server = createServer((_, answer) => {
    asked += 1;
    if (asked === 1) answer.writeHead(503, { 'Retry-After': '1' }).end();
    else answer.end(body);
  }).listen(0, '127.0.0.1');
  context.after(() => { server.close(); rmSync(folder, { recursive: true }); });
  await new Promise(resolve => server.once('listening', resolve));
  await promisify(execFile)(process.execPath, [path.resolve('scripts/fetch-content.ts')], {
    cwd: folder, env: { ...process.env, CONTENT_API: `http://127.0.0.1:${(server.address() as AddressInfo).port}` },
  });
  assert.deepEqual([asked, readFileSync(path.join(folder, snapshotFile), 'utf8')], [2, body]);
});
