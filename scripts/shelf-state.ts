// What a shelf command that was killed can leave behind, and how the next command deals with it.
// Nothing here reads a book, so `npm run codegen` can start with it. Run as a script, it puts the shelf back.
import { randomUUID } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const stop = (message: string): never => { throw new Error(message); };

/** Git ignores this folder. The shelf is prepared here, on the same disk. */
export const work = path.join(root, '.artifacts', 'shelf');
export const oldShelf = (folder: string) => path.join(folder, 'shelf-before');
const lockFile = (folder: string) => path.join(folder, 'lock');
const previewFile = path.join(work, 'preview');

/** What the lock says of its owner: a process number for the message, and a word that only the call that took it knows. */
function lockOwner(file: string) {
  try { return readFileSync(file, 'utf8'); } catch { return ''; }
}

/**
 * One command at a time, from its first look at the shelf until its change is written or dropped. The lock is
 * linked into place with its owner already in it, so nobody can see it empty. Whether an old one still counts
 * cannot be told safely from here, so nothing but its owner or the author removes it. Returns what gives it back.
 */
export function lockShelf(folder: string) {
  const file = lockFile(folder), token = randomUUID(), lock = `${process.pid} ${token}`, mine = `${file}-${token}`;
  mkdirSync(folder, { recursive: true });
  writeFileSync(mine, lock);
  try { linkSync(mine, file); } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    const owner = Number.parseInt(lockOwner(file));
    stop(`Another shelf command${owner ? `, process ${owner},` : ''} is at work on book/shelf. Finish it first. If none is running, one was interrupted: delete ${file} and run this again`);
  } finally { rmSync(mine, { force: true }); }
  return lock;
}
export const holdsLock = (folder: string, lock: string) => lockOwner(lockFile(folder)) === lock;
export function unlockShelf(folder: string, lock: string) {
  if (holdsLock(folder, lock)) rmSync(lockFile(folder));
}

/** A command that was killed in the middle of the exchange left the old shelf aside. Whoever holds the lock puts it back. */
export function putShelfBack(shelf: string, folder: string) {
  if (existsSync(shelf) || !existsSync(oldShelf(folder))) return false;
  renameSync(oldShelf(folder), shelf);
  return true;
}

/** Only puts an interrupted shelf back. */
export function recoverShelf(shelf: string, folder: string) {
  if (existsSync(shelf)) return false;
  const lock = lockShelf(folder);
  try { return putShelfBack(shelf, folder); } finally { unlockShelf(folder, lock); }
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
