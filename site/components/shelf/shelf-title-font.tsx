import { withBasePath } from '../../config/deployment.ts';
import { shelfFont } from '../../content/heading-font.ts';

/** The heading font's second file. Only pages that show shelf titles name it, and a browser loads it only for its own characters. */
export function ShelfTitleFont() {
  const font = shelfFont();
  if (!font) return null;
  const source = withBasePath('/shelf-files/' + font.file, process.env.NEXT_PUBLIC_BASE_PATH);
  return <style href={font.file} precedence="default">{`@font-face {
    font-family: "Vibe Heading Serif";
    src: url("${source}") format("woff2");
    font-weight: 700;
    font-display: swap;
    unicode-range: ${font.range};
  }`}</style>;
}
