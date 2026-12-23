import { getReloadGuard } from '../components/reading/reload-position.ts';
import { withBasePath } from '../config/deployment.ts';
import { getPointerFocus } from '../theme/pointer-focus.ts';
import { getPassageSizeBootstrap } from '../theme/reading-size.ts';
import { getThemeBootstrap } from '../theme/runtime.ts';

// A CSS asset import makes Next emit a root preconnect outside the Pages prefix.
// The licensed subset is fetched only where the reader's heading rules use it.
const titleFont = withBasePath('/fonts/VibeHeadingSerif-Bold.woff2', process.env.NEXT_PUBLIC_BASE_PATH);

export function ThemeHead() {
  return (
    <head>
      <style>{`@font-face {
        font-family: "Vibe Heading Serif";
        src: url("${titleFont}") format("woff2");
        font-weight: 700;
        font-display: swap;
      }`}</style>
      <script id="btf-passage-size-bootstrap" dangerouslySetInnerHTML={{ __html: getPassageSizeBootstrap() + getReloadGuard() + getPointerFocus() }} />
      <script id="btf-theme-bootstrap" dangerouslySetInnerHTML={{ __html: getThemeBootstrap() }} />
    </head>
  );
}
