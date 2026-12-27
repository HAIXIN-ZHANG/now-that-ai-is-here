// What a cover file holds besides its picture. A phone or a drawing program can write a place, a name or a prompt into it.
type Part = { bytes: Buffer; name: string; private: boolean };
type Picture = { type: 'webp' | 'jpg' | 'png'; parts: Part[] };

const plainPng = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'cHRM', 'gAMA', 'iCCP', 'sRGB', 'pHYs', 'sBIT', 'bKGD', 'cICP']);
const plainWebp = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ICCP', 'ANIM', 'ANMF']);
const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngParts(bytes: Buffer): Part[] {
  const parts: Part[] = [{ bytes: bytes.subarray(0, 8), name: 'signature', private: false }];
  for (let at = 8, ended = false; at < bytes.length;) {
    if (ended) return [...parts, { bytes: bytes.subarray(at), name: 'data after the picture', private: true }];
    const name = bytes.toString('latin1', at + 4, at + 8), end = at + 12 + bytes.readUInt32BE(at);
    if (end > bytes.length) throw new RangeError();
    parts.push({ bytes: bytes.subarray(at, end), name, private: !plainPng.has(name) });
    ended = name === 'IEND';
    at = end;
  }
  return parts;
}

function webpParts(bytes: Buffer): Part[] {
  const size = 8 + bytes.readUInt32LE(4), parts: Part[] = [];
  if (size > bytes.length) throw new RangeError();
  for (let at = 12; at < size;) {
    const name = bytes.toString('latin1', at, at + 4), length = bytes.readUInt32LE(at + 4), end = at + 8 + length + length % 2;
    if (end > size) throw new RangeError();
    parts.push({ bytes: bytes.subarray(at, end), name, private: !plainWebp.has(name) });
    at = end;
  }
  if (size < bytes.length) parts.push({ bytes: bytes.subarray(size), name: 'data after the picture', private: true });
  return parts;
}

function jpegParts(bytes: Buffer): Part[] {
  const parts: Part[] = [{ bytes: bytes.subarray(0, 2), name: 'start', private: false }];
  for (let at = 2; at < bytes.length;) {
    if (bytes[at] !== 0xff) throw new RangeError();
    const marker = bytes[at + 1];
    if (marker === 0xd9) {
      parts.push({ bytes: bytes.subarray(at, at + 2), name: 'end', private: false });
      if (at + 2 < bytes.length) parts.push({ bytes: bytes.subarray(at + 2), name: 'data after the picture', private: true });
      return parts;
    }
    let end = at + 2 + bytes.readUInt16BE(at + 2);
    if (end > bytes.length) throw new RangeError();
    const body = bytes.toString('latin1', at + 4, at + 16);
    // JFIF, a colour profile and Adobe's colour marker describe the picture. The other application parts and a comment do not.
    const plain = marker < 0xe0 || marker === 0xe0 && body.startsWith('JFIF') || marker === 0xe2 && body.startsWith('ICC_PROFILE') || marker === 0xee && body.startsWith('Adobe');
    // After a scan header the picture's own data runs to the next marker.
    if (marker === 0xda) while (end < bytes.length && !(bytes[end] === 0xff && bytes[end + 1] !== 0 && !(bytes[end + 1] >= 0xd0 && bytes[end + 1] <= 0xd7))) end++;
    parts.push({ bytes: bytes.subarray(at, end), name: marker === 0xfe ? 'comment' : body.startsWith('Exif') ? 'Exif' : body.startsWith('http://ns.ad') ? 'XMP' : 'APP' + (marker - 0xe0), private: !plain });
    at = end;
  }
  throw new RangeError();
}

function readPicture(bytes: Buffer): Picture | null {
  try {
    if (bytes.subarray(0, 8).equals(signature)) return { type: 'png', parts: pngParts(bytes) };
    if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return { type: 'webp', parts: webpParts(bytes) };
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return { type: 'jpg', parts: jpegParts(bytes) };
  } catch (error) { if (!(error instanceof RangeError)) throw error; }
  return null;
}

/** Why these bytes may not be published under this file name, or null. */
export function pictureProblem(bytes: Buffer, extension: string): string | null {
  const picture = readPicture(bytes);
  if ('.' + picture?.type !== extension) return picture ? `is a ${picture.type} picture under another name` : 'is not a complete webp, jpg or png picture';
  const extra = picture!.parts.filter(part => part.private).map(part => part.name.trim());
  return extra.length ? `carries more than its picture: ${[...new Set(extra)].join(', ')}` : null;
}

/** The same picture, pixel for pixel, without the parts that do not draw it. */
export function onlyPicture(bytes: Buffer): Buffer {
  const picture = readPicture(bytes);
  if (!picture || !picture.parts.some(part => part.private)) return bytes;
  const parts = picture.parts.filter(part => !part.private).map(part => Buffer.from(part.bytes));
  if (picture.type !== 'webp') return Buffer.concat(parts);
  // The header says which parts follow, so it must not promise the removed ones.
  for (const part of parts) if (part.toString('latin1', 0, 4) === 'VP8X') part[8] &= ~0b1100;
  const body = Buffer.concat([Buffer.from('WEBP'), ...parts]), head = Buffer.from('RIFF\0\0\0\0', 'latin1');
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}
