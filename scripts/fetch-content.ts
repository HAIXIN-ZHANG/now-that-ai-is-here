// The first step of codegen. With CONTENT_API set, it asks the backend for everything a reader may open.
// It never falls back to the files in book/: they also hold what the author has hidden in the backend.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { snapshotFile, type Snapshot } from '../site/content/backend-content.ts';

const { CONTENT_API } = process.env;
if (CONTENT_API) {
  rmSync(snapshotFile, { force: true });
  const address = new URL('/api/v1/snapshot', CONTENT_API);
  const answer = await fetch(address, { signal: AbortSignal.timeout(60_000) }).catch((error: Error) => {
    throw new Error(`CONTENT_API is set, and ${address} does not answer. Start the backend, or build without CONTENT_API`, { cause: error });
  });
  if (!answer.ok) throw new Error(`${address} answered ${answer.status}`);
  const text = await answer.text(), { release, works, items } = JSON.parse(text) as Snapshot;
  if (!works?.length || !items?.length) throw new Error(`${address} has no content. Publish a release there first`);
  mkdirSync(path.dirname(snapshotFile), { recursive: true });
  writeFileSync(snapshotFile, text);
  const locked = items.filter(({ visibility }) => visibility === 'locked').length;
  console.log(`Content from the backend: ${release ? `release ${release.id}, commit ${release.source_commit.slice(0, 8)}` : 'no release'}, ` +
    `${works.length} works and ${items.length} texts${locked ? `. ${locked} locked ones are left out` : ''}.`);
}
