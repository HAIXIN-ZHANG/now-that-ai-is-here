import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const digest = (bytes: string | Uint8Array) => createHash('sha256').update(bytes).digest('hex');

/** The fingerprint of a text as it is now. Saved places and update logs compare it with the one a reader had before. */
export const sourceDigest = (source: string) => digest(readFileSync(source));
