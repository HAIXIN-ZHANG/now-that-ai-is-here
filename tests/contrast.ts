// WCAG relative luminance for the reader's opaque sRGB tokens and their computed CSS values.
export function luminance(color: string) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  const rgb = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(color);
  const channels = hex ? [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16)) : rgb?.slice(1).map(Number);
  if (!channels || channels.some(channel => channel > 255)) throw new Error('Expected opaque sRGB, got ' + color);
  const [r, g, b] = channels.map(channel => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
