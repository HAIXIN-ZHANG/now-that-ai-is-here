// What a shelf command that was killed can leave behind, and how the next command deals with it.
// Nothing here reads a book, so `npm run codegen` can start with it. Run as a script, it puts the shelf back.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const stop = (message: string): never => { throw new Error(message); };

/** Git ignores this folder. The shelf is prepared here, on the same disk. */
export const work = path.join(root, '.artifacts', 'shelf');
export const oldShelf = (folder: string) => path.join(folder, 'shelf-before');
const lockFile = (folder: string) => path.join(folder, 'lock');
const previewFile = path.join(work, 'preview');

/** Is this one of our processes, and not a later one that got the same number? */
function isRunning(id: number) {
  try { return /\b(?:node|next)\b/.test(execFileSync('ps', ['-o', 'command=', '-p', String(id)], { encoding: 'utf8' })); } catch { return false; }
}

/** One command at a time prepares a shelf. The lock names its process, and counts for nothing once that is gone. */
export function lockShelf(folder: string) {
  const file = lockFile(folder);
  mkdirSync(folder, { recursive: true });
  if (existsSync(file)) {
    const owner = Number(readFileSync(file, 'utf8'));
    if (owner !== process.pid && isRunning(owner)) stop(`Another shelf command is running, process ${owner}. Finish it first`);
    rmSync(file, { force: true });
  }
  // `wx` lets only one of two commands that start together through.
  try { writeFileSync(file, String(process.pid), { flag: 'wx' }); } catch { stop('Another shelf command started at the same moment. Run this one again'); }
}
export const unlockShelf = (folder: string) => rmSync(lockFile(folder), { force: true });

/** A command that was killed in the middle of the exchange left the old shelf here. Put it back. */
export function recoverShelf(shelf: string, folder: string) {
  if (existsSync(shelf) || !existsSync(oldShelf(folder))) return false;
  lockShelf(folder);
  renameSync(oldShelf(folder), shelf);
  unlockShelf(folder);
  return true;
}

/** Without this a build would quietly publish a site that has lost its shelf. */
export function requireShelf(shelf: string, folder: string) {
  if (existsSync(shelf)) return;
  stop(existsSync(oldShelf(folder)) ? 'book/shelf is missing, because a shelf command was interrupted. Its last good copy is safe. Run npm run shelf to put it back, and commit nothing before that'
    : 'book/shelf is missing. Restore it from Git');
}

/** The development server keeps copies of the pages it showed, so a preview leaves private text here. */
const previewCache = path.join(root, 'site', '.next', 'dev');

/** Notes the preview's process group. The server starts processes of its own, and one of them can outlive the others. */
export function notePreview(group: number) {
  mkdirSync(work, { recursive: true });
  writeFileSync(previewFile, String(group));
}
export function clearPreviewCache() {
  rmSync(previewCache, { recursive: true, force: true });
  rmSync(path.join(work, 'preview-titles.woff2'), { force: true });
  rmSync(previewFile, { force: true });
}

/** Clears what a killed preview left, and only that: an ordinary development server's cache stays. */
export function clearAbandonedPreview() {
  if (!existsSync(previewFile)) return;
  const group = Number(readFileSync(previewFile, 'utf8'));
  let running = false;
  try { running = group > 1 && process.kill(-group, 0); } catch { /* Nothing of it is left. */ }
  if (running) console.warn(`A private preview is still running. Its cache is cleared after it stops. To stop it now: kill -- -${group}`);
  else clearPreviewCache();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (recoverShelf(path.join(root, 'book', 'shelf'), work)) console.log('An interrupted command had moved book/shelf away. It is back as it was.');
}
