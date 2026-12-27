import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sharePictures, shareSize } from '../site/config/share-images.ts';

export function imageSize(file: Buffer): { width: number; height: number } {
  if (file.length >= 24 && file.subarray(0, 8).toString('latin1') === '\x89PNG\r\n\x1a\n') {
    return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
  }
  if (file.readUInt16BE(0) === 0xffd8) {
    // Walk the segments to the frame header, which is the only one that holds the size.
    for (let at = 2; at + 9 < file.length;) {
      const marker = file[at + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: file.readUInt16BE(at + 5), width: file.readUInt16BE(at + 7) };
      }
      at += 2 + file.readUInt16BE(at + 2);
    }
  }
  throw new Error('Expected a PNG or JPEG picture');
}

/** Every named picture must be in the export at the size the pages state. */
export async function verifySharePictures(output: string) {
  for (const { file, alt } of Object.values(sharePictures)) {
    assert.ok(alt.trim(), `${file}: a sharing picture needs a text alternative`);
    assert.deepEqual(imageSize(await readFile(path.join(output, file))), shareSize, `${file}: wrong size`);
  }
}
